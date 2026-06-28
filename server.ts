import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Veo Start Video Generation Endpoint
  app.post("/api/generate-video", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Property description/prompt is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "GEMINI_API_KEY environment variable is not configured. Please supply it via the Settings panel." 
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      // Trigger Veo Lite 3.1 video generation
      const operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      res.json({ operationName: operation.name });
    } catch (error: any) {
      console.error("Veo Generate Video Error:", error);
      res.status(500).json({ error: error.message || "Failed to trigger video generation" });
    }
  });

  // Floor Plan Generation Endpoint (Imagen)
  app.post("/api/generate-floor-plan", async (req, res) => {
    try {
      const { description } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Property description or layout specification is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "GEMINI_API_KEY environment variable is not configured. Please supply it via the Settings panel." 
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      // Build architectural blueprint prompt
      const prompt = `A professional, high-quality, 2D architectural blueprint floor plan, minimal design, black and white line art with selective modern color accents, cleanly labeled sections. Layout description: ${description}. Technical drawing, top-down bird's-eye view, precise vector blueprint aesthetic, real estate property floor plan asset, architectural drawing, clean white background, sharp details.`;

      // Call Imagen model as instructed in gemini-api skill
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '4:3',
        },
      });

      if (!response.generatedImages || response.generatedImages.length === 0) {
        return res.status(500).json({ error: "No image was returned by the Imagen generation engine" });
      }

      const base64EncodeString: string = response.generatedImages[0].image.imageBytes;
      const imageUrl = `data:image/jpeg;base64,${base64EncodeString}`;

      res.json({ floorPlanUrl: imageUrl });
    } catch (error: any) {
      console.error("Floor Plan Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate floor plan layout" });
    }
  });

  // 2. Veo Poll/Status Endpoint
  app.post("/api/video-status", async (req, res) => {
    try {
      const { operationName } = req.body;
      if (!operationName) {
        return res.status(400).json({ error: "Operation name is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
      }

      const { GoogleGenAI, GenerateVideosOperation } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });

      res.json({
        done: updated.done,
        error: updated.error,
        response: updated.response
      });
    } catch (error: any) {
      console.error("Veo Poll Status Error:", error);
      res.status(500).json({ error: error.message || "Failed to check status" });
    }
  });

  // 3. Veo Proxy Download Endpoint
  app.post("/api/video-download", async (req, res) => {
    try {
      const { operationName } = req.body;
      if (!operationName) {
        return res.status(400).json({ error: "Operation name is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
      }

      const { GoogleGenAI, GenerateVideosOperation } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      const op = new GenerateVideosOperation();
      op.name = operationName;
      const updated = await ai.operations.getVideosOperation({ operation: op });

      if (!updated.done) {
        return res.status(400).json({ error: "Video processing is not yet finished" });
      }

      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) {
        return res.status(404).json({ error: "Video asset URI not found in operation result" });
      }

      // Proxy fetch the asset using internal authority credentials
      const videoRes = await fetch(uri, {
        headers: { 'x-goog-api-key': apiKey },
      });

      if (!videoRes.ok) {
        return res.status(videoRes.status).send("Failed to retrieve final video file from Veo storage");
      }

      // Convert to buffered bytes and pipe
      const arrayBuffer = await videoRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      res.setHeader('Content-Type', 'video/mp4');
      res.send(buffer);
    } catch (error: any) {
      console.error("Veo Video Download Error:", error);
      res.status(500).json({ error: error.message || "Failed to proxy video bundle download" });
    }
  });

  // 4. Integrate Vite Middleware (Handles UI client SPA serving)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer();
