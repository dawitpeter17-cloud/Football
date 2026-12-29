import { createServer } from "node:http";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

export const ffmpegQueue = new Queue("ffmpeg", { connection });

const worker = new Worker(
  "ffmpeg",
  async (job) => {
    // Phase 3 implements transcode/clip/playlist export. Until then jobs fail honestly.
    throw new Error(
      `FFmpeg worker is scaffolded but not processing jobs yet (received ${job.name}). Phase 3 will add transcode, clip export, thumbnails, and HLS.`,
    );
  },
  { connection },
);

worker.on("failed", (job, error) => {
  console.error(JSON.stringify({ level: "error", jobId: job?.id, message: error.message }));
});

const port = Number(process.env.WORKER_HEALTH_PORT || 3002);
createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "worker", ffmpeg: "not_implemented" }));
    return;
  }
  res.writeHead(404);
  res.end();
}).listen(port, "0.0.0.0");

console.log(JSON.stringify({ level: "info", message: "worker listening", port }));
