# Video Editor Backend

A backend application for automated video editing, built with NestJS and TypeScript.

The application is designed to simplify video editing by automatically detecting and removing unnecessary segments, such as silent pauses and, in future versions, filler words.

## Project Overview

This project was created to explore backend development beyond traditional CRUD applications, with a focus on asynchronous processing, media manipulation, file management, background jobs, and system architecture.

The current implementation supports automatic silence removal while preserving audio and video synchronization and keeping the original media file unchanged.

## Current Features

- Project creation and management.
- Media file upload using multipart/form-data.
- File size and signature validation.
- Local file storage.
- PostgreSQL-based project and media metadata persistence.
- Asynchronous video processing using BullMQ and Redis.
- Video metadata extraction using FFprobe.
- Automatic silence detection using FFmpeg.
- Calculation of video segments to preserve.
- Automatic audio and video trimming and concatenation.
- Rendering progress calculation based on FFmpeg output.
- Processing job status tracking through REST API.
- Unit and end-to-end testing.
- Automated CI pipeline using GitHub Actions.

## Tech Stack

| Technology     | Purpose                               |
| -------------- | ------------------------------------- |
| Node.js        | Runtime environment                   |
| TypeScript     | Application development               |
| NestJS         | Backend framework                     |
| PostgreSQL     | Relational database                   |
| TypeORM        | Database access and migrations        |
| Redis          | Background job storage                |
| BullMQ         | Job queue and asynchronous processing |
| FFmpeg         | Media analysis and video processing   |
| FFprobe        | Media metadata extraction             |
| Multer         | File upload handling                  |
| Zod            | Request validation                    |
| Docker Compose | Local infrastructure                  |
| Vitest         | Unit and end-to-end testing           |
| GitHub Actions | Continuous integration                |

## Architecture

The application follows a modular architecture with separated responsibilities.

```text
src/
├── database/
├── projects/
├── media/
├── queues/
├── processing/
└── ffmpeg/
```

### Core Modules

**Projects Module**

Manages project creation, retrieval, and persistence.

**Media Module**

Handles media uploads, file validation, local storage, and media metadata persistence.

**Queues Module**

Configures the Redis connection and BullMQ infrastructure.

**Processing Module**

Manages background processing jobs and coordinates the video processing pipeline.

**FFmpeg Module**

Provides independent services for media metadata extraction, silence detection, video trimming, and rendering progress calculation.

## Video Processing Pipeline

```mermaid
flowchart TD
    A[Client] --> B[Create project]
    B --> C[Upload media]
    C --> D[Validate file]
    D --> E[Store original file]
    E --> F[Save metadata in PostgreSQL]
    F --> G[Request video processing]
    G --> H[BullMQ / Redis]
    H --> I[Processing Worker]
    I --> J[Extract metadata with FFprobe]
    J --> K[Detect silent segments]
    K --> L[Calculate intervals to preserve]
    L --> M[Build FFmpeg filter graph]
    M --> N[Trim and concatenate audio and video]
    N --> O[Save processed video]
    O --> P[Complete background job]
```

### 1. Media Upload

The client uploads a media file associated with an existing project.

Multer writes the uploaded file directly to a temporary directory instead of buffering the entire file in memory.

The application validates the file, moves it to permanent storage, and saves its metadata in PostgreSQL.

### 2. Background Job Creation

A video processing request creates a BullMQ job containing the project and media identifiers.

The API returns an HTTP 202 response with a job ID without waiting for the processing operation to finish.

This separates resource-intensive media processing from the HTTP request lifecycle.

### 3. Metadata Extraction

FFprobe analyzes the original video and extracts:

- Duration.
- Resolution.
- Frame rate.
- Video codec.
- Audio codec.
- Audio stream availability.

### 4. Silence Detection

FFmpeg analyzes the audio stream using the `silencedetect` filter.

The current detection parameters are:

- Silence threshold: -35 dB.
- Minimum silence duration: 0.5 seconds.

The application reads FFmpeg's output stream and extracts the start and end timestamps of silent segments.

### 5. Interval Calculation

A TypeScript algorithm calculates which parts of the original video should be preserved based on the detected silent segments and the total video duration.

These intervals are used to generate a dynamic FFmpeg filter graph.

### 6. Video Rendering

FFmpeg trims both audio and video streams using the same time intervals.

The processing pipeline uses:

- `trim` and `atrim` for segment extraction.
- `setpts` and `asetpts` for timestamp adjustment.
- `concat` for segment concatenation.
- H.264 and AAC for output encoding.

The processed video is saved as a separate MP4 file, leaving the original file unchanged.

## Rendering Progress

The application calculates rendering progress using FFmpeg's machine-readable output.

```text
-progress pipe:1
```

The output is processed through Node.js streams and the `readline` module.

Progress is calculated using the current output timestamp and the expected duration of the processed video.

```text
Progress = Output timestamp / Expected duration × 100
```

The calculation handles invalid values, duplicate updates, and minor duration differences caused by encoding.

Rendering progress reaches 100% only after the FFmpeg process exits successfully.

Integration with BullMQ job progress and overall multi-stage processing progress is currently in development.

## Engineering Decisions

### Asynchronous Processing

Video rendering is a resource-intensive operation that should not block an HTTP request.

BullMQ and Redis provide a background processing mechanism that separates API requests from long-running tasks.

### Memory-Efficient File Uploads

Uploaded media files are written directly to disk rather than being stored entirely in application memory.

This approach reduces memory consumption during file uploads.

### Direct Integration with FFmpeg

Instead of relying on an FFmpeg wrapper library, the application interacts directly with external processes through the Node.js `child_process` module.

- `execFile` is used for FFprobe metadata extraction.
- `spawn` is used for FFmpeg operations and incremental output processing.
- `readline` is used to process complete lines from output streams.

### Separation of Responsibilities

Media processing services are independent of BullMQ.

The processing worker coordinates the pipeline, while dedicated services handle media analysis and rendering.

This separation allows new processing operations to be introduced without tightly coupling them to the job queue.

### Original File Preservation

Every processing operation generates a separate output file.

The original media file remains available for future processing operations.

## REST API

### Projects

| Method | Endpoint        | Description           |
| ------ | --------------- | --------------------- |
| POST   | `/projects`     | Create a project      |
| GET    | `/projects`     | Retrieve all projects |
| GET    | `/projects/:id` | Retrieve a project    |

### Media

| Method | Endpoint                     | Description            |
| ------ | ---------------------------- | ---------------------- |
| POST   | `/projects/:projectId/media` | Upload a media file    |
| GET    | `/projects/:projectId/media` | Retrieve project media |

### Processing

| Method | Endpoint                                                | Description                           |
| ------ | ------------------------------------------------------- | ------------------------------------- |
| POST   | `/projects/:projectId/media/:mediaId/processing`        | Start video processing                |
| GET    | `/projects/:projectId/media/:mediaId/processing/:jobId` | Retrieve processing status and result |

## Getting Started

### Prerequisites

- Node.js
- npm
- Docker and Docker Compose
- FFmpeg and FFprobe available in the system PATH

### Installation

Clone the repository:

```bash
git clone https://github.com/EvgeniaChrimli/video-editor-backend.git
cd video-editor-backend
```

Install dependencies:

```bash
npm ci
```

### Environment Variables

Create a `.env` file in the project root.

Example development configuration:

```env
POSTGRES_HOST=127.0.0.1
POSTGRES_PORT=5433
POSTGRES_USER=video_editor
POSTGRES_PASSWORD=dev_password
POSTGRES_DB=video_editor

REDIS_HOST=127.0.0.1
REDIS_PORT=6380
```

These credentials are intended for local development only.

### Start Infrastructure

```bash
docker compose up -d
```

### Run Database Migrations

```bash
npm run migration:run
```

### Start the Application

```bash
npm run start:dev
```

The application is available at:

```text
http://localhost:3000
```

## Usage Example

### Create a Project

```http
POST /projects
Content-Type: application/json
```

```json
{
  "name": "My video project"
}
```

### Upload a Video

```http
POST /projects/:projectId/media
Content-Type: multipart/form-data
```

Provide the video using the `file` form field.

### Start Processing

```http
POST /projects/:projectId/media/:mediaId/processing
```

Example response:

```json
{
  "jobId": "7"
}
```

### Retrieve the Processing Result

```http
GET /projects/:projectId/media/:mediaId/processing/7
```

Example completed job response:

```json
{
  "jobId": "7",
  "status": "completed",
  "progress": 0,
  "result": {
    "intervals": [
      {
        "start": 0,
        "end": 1.66775
      }
    ],
    "metadata": {
      "duration": 48.716667,
      "width": 1920,
      "height": 1080,
      "fps": 60,
      "videoCodec": "h264",
      "audioCodec": "aac",
      "hasAudio": true
    },
    "keepIntervals": [
      {
        "start": 1.66775,
        "end": 48.716667
      }
    ],
    "outputStorageKey": "projects/<projectId>/processed/7.mp4"
  },
  "failedReason": null
}
```

This is an illustrative response. The `progress` field remains unchanged until rendering progress is connected to BullMQ.

## Testing

The project uses Vitest for unit and end-to-end testing.

Run unit tests:

```bash
npm run test
```

Run end-to-end tests:

```bash
npm run test:e2e
```

End-to-end tests require a separate PostgreSQL test database, a corresponding `.env.test` configuration, and applied test database migrations.

```bash
npm run migration:run:test
```

## Continuous Integration

GitHub Actions runs automated checks, including:

- Dependency installation.
- Type checking.
- Linting.
- Unit tests.
- Database migrations.
- End-to-end tests.
- Application build.

PostgreSQL and Redis service containers provide the required infrastructure during CI execution.

## Roadmap

### Completed

- [x] NestJS application architecture
- [x] REST API
- [x] PostgreSQL integration
- [x] Database migrations
- [x] Media upload and validation
- [x] Local file storage
- [x] Redis and BullMQ integration
- [x] FFprobe metadata extraction
- [x] Automatic silence detection
- [x] Video trimming and concatenation
- [x] Rendering progress calculation
- [x] Unit and E2E testing infrastructure
- [x] Continuous integration

### Planned

- [ ] Overall multi-stage processing progress
- [ ] BullMQ progress integration
- [ ] Improved error handling and file cleanup
- [ ] Safe job retries
- [ ] Processed media metadata persistence
- [ ] Media download and streaming endpoints
- [ ] Configurable silence detection parameters
- [ ] S3-compatible object storage
- [ ] Speech recognition with word-level timestamps
- [ ] Automatic filler word removal
- [ ] Extensible video processing pipeline
- [ ] Real-time processing updates via Server-Sent Events
- [ ] React and TypeScript frontend
- [ ] Production deployment and CD pipeline

## Project Status

This project is under active development.

The core automatic silence removal pipeline is functional. The current development focus is improving processing progress tracking, reliability, and extensibility before introducing additional video editing operations.

## Author

**Evgeniia Khrimli**

Frontend developer expanding into backend development, asynchronous systems, and full-stack application architecture.

GitHub: https://github.com/EvgeniaChrimli
