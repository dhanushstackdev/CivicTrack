package com.civictrack.media;

import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.config.StorageProperties;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private final Path rootDir;
    private final long maxFileSizeBytes;

    public FileStorageService(StorageProperties props) {
        this.rootDir = Paths.get(props.uploadDir()).toAbsolutePath().normalize();
        this.maxFileSizeBytes = props.maxFileSizeBytes();
    }

    public String storeImage(MultipartFile file, String subFolder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("File exceeds maximum size of 5 MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Only JPEG, PNG, and WebP images are allowed");
        }

        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
        String safeFileName = UUID.randomUUID() + ext;
        Path targetDir = rootDir.resolve(subFolder).normalize();
        Path targetPath = targetDir.resolve(safeFileName).normalize();

        if (!targetPath.startsWith(rootDir)) {
            throw new BadRequestException("Invalid file storage path");
        }

        try {
            Files.createDirectories(targetDir);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            return subFolder + "/" + safeFileName;
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store uploaded image", ex);
        }
    }

    public Resource loadAsResource(String relativePath) {
        Path filePath = rootDir.resolve(relativePath).normalize();
        if (!filePath.startsWith(rootDir) || !Files.exists(filePath)) {
            throw new ResourceNotFoundException("Media file not found");
        }
        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Media file not found");
        }
    }
}
