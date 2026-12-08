package com.civictrack.media;

import com.civictrack.common.ResourceNotFoundException;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/media")
public class MediaController {

    private final ComplaintMediaRepository mediaRepository;
    private final FileStorageService storageService;

    public MediaController(ComplaintMediaRepository mediaRepository, FileStorageService storageService) {
        this.mediaRepository = mediaRepository;
        this.storageService = storageService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Resource> getMedia(@PathVariable Long id) {
        ComplaintMedia media = mediaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Media not found"));
        Resource resource = storageService.loadAsResource(media.getFilePath());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(media.getContentType()))
                .body(resource);
    }
}
