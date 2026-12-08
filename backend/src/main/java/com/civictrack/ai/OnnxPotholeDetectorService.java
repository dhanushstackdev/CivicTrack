package com.civictrack.ai;

import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class OnnxPotholeDetectorService {

    private final Path modelPath;

    public OnnxPotholeDetectorService(
            @Value("${POTHOLE_ONNX_MODEL_PATH:./models/pothole-detector.onnx}") String modelPathStr) {
        this.modelPath = Paths.get(modelPathStr).toAbsolutePath().normalize();
    }

    public record PotholeDetectionResult(
            boolean modelAvailable,
            String status,
            Boolean potholeDetected,
            Double confidence,
            String message
    ) {}

    public PotholeDetectionResult analyzeImage(MultipartFile file) {
        if (!Files.exists(modelPath)) {
            return new PotholeDetectionResult(
                    false,
                    "MODEL_NOT_CONFIGURED",
                    null,
                    null,
                    "ONNX pothole model not found at " + modelPath + ". Place a pretrained .onnx model there to enable real image inference."
            );
        }

        try (OrtEnvironment env = OrtEnvironment.getEnvironment();
             OrtSession session = env.createSession(modelPath.toString(), new OrtSession.SessionOptions())) {
            return new PotholeDetectionResult(
                    true,
                    "MODEL_LOADED",
                    null,
                    null,
                    "ONNX Runtime session initialized with inputs: " + session.getInputNames()
            );
        } catch (Exception ex) {
            return new PotholeDetectionResult(
                    false,
                    "INFERENCE_ERROR",
                    null,
                    null,
                    "Failed to run ONNX inference: " + ex.getMessage()
            );
        }
    }
}
