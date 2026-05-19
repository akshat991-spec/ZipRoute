# ZipRoute - Scalable URL Shortener with Analytics

ZipRoute is a production-ready, highly scalable URL shortening service inspired by bit.ly. It was designed from the ground up as a backend engineering case study to demonstrate modern system design principles, caching strategies, asynchronous processing, and clean architecture.

## 🚀 Key Features

- **Blazing Fast Redirects**: Achieved using a Redis Cache-Aside pattern.
- **Asynchronous Analytics**: Click events are buffered in Redis and batched to PostgreSQL by a background worker, ensuring the redirect path remains non-blocking.
- **Custom Aliases**: Support for user-defined custom short links.
- **Collision Resistance**: Base62 shortcode generation using a highly customized alphabet with collision retry mechanisms.
- **Clean Architecture**: Strong separation of concerns (Controllers, Services, Repositories).
- **Professional Dashboard**: React/Vite frontend with Recharts for visual analytics.

## 🏗️ Architecture & System Design

The architecture is designed to handle a read-heavy workload (typical of URL shorteners where redirects vastly outnumber URL creation).

### 1. The Redirect Flow (Read-Heavy Optimization)
When a user hits a short link (`/:code`):
1. **Cache Look-aside**: The Express server queries Redis for the `originalUrl`. 
   - **Cache Hit**: Instant 301 redirect.
   - **Cache Miss**: Query PostgreSQL, repopulate Redis (with TTL), then redirect.
2. **Non-Blocking Analytics**: We do NOT write to PostgreSQL synchronously. The click event (IP, UserAgent, Timestamp) is pushed to a Redis List (`analytics:click_events`).

### 2. The Background Worker (Write Optimization)
A Node.js worker polls the Redis List every few seconds. It pops a batch of click events (e.g., 50 at a time) and performs a bulk insert into PostgreSQL using Prisma `createMany`. This protects the database from write spikes during viral traffic.

### 3. Collision Strategy
Base62 encoding gives us 62^7 (~3.5 Trillion) combinations for a 7-character string. Instead of a centralized counter (which can become a bottleneck without Zookeeper/Snowflake), ZipRoute uses a fast cryptographically secure NanoID generator with a database retry mechanism on collision (optimistic approach).

## 🛠️ Tech Stack

**Backend**
- Node.js & Express.js
- TypeScript
- PostgreSQL (Primary Datastore)
- Prisma ORM (Type-safe database access)
- Redis (Caching & Message Queue)

**Frontend**
- React (Vite)
- TailwindCSS (Styling)
- Recharts (Analytics Data Visualization)
- Lucide React (Icons)

**Infrastructure**
- Docker & Docker Compose

## 📦 Database Schema (Prisma)

```prisma
model Url {
  id          String       @id // The Base62 short code
  originalUrl String
  customAlias String?      @unique
  createdAt   DateTime     @default(now())
  clickEvents ClickEvent[]
}

model ClickEvent {
  id        String   @id @default(uuid())
  urlId     String
  timestamp DateTime @default(now())
  ipHash    String?
  userAgent String?
}
```

## 🚀 Setup & Deployment

### 1. Start Infrastructure
Make sure Docker is running, then spin up PostgreSQL and Redis:
```bash
docker-compose up -d
```

### 2. Backend Setup
```bash
cd backend
npm install
# Push the schema to the database
npx prisma db push
# Generate the Prisma client
npx prisma generate
# Start the server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🔌 API Documentation

### POST `/api/shorten`
Generates a new short URL.
**Body:**
```json
{
  "originalUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "customAlias": "rickroll" // Optional
}
```
**Response (201):**
```json
{
  "shortUrl": "http://localhost:5000/rickroll",
  "id": "rickroll",
  "originalUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```

### GET `/:code`
Redirects the user to the original URL.
**Response (301):** Redirect to target URL.

### GET `/api/analytics/:code`
Fetches analytics for a specific short link.
**Response (200):**
```json
{
  "url": { ... },
  "totalClicks": 1245,
  "clicksByDate": [
    { "date": "2026-05-18T00:00:00.000Z", "count": 140 }
  ]
}
```

## 🔮 Future Scalability Improvements (For Production)

If traffic scales to thousands of requests per second:
1. **Database Sharding**: Shard the PostgreSQL `Url` table based on the first character of the Base62 hash.
2. **Kafka/RabbitMQ**: Replace Redis Lists with Apache Kafka for more durable, scalable analytics event streaming.
3. **Key Generation Service (KGS)**: Pre-generate a pool of unused Base62 tokens in a separate microservice to eliminate DB collision checks entirely during shortening.
4. **Geo-DNS & CDN**: Route users to the closest regional data center, edge-caching redirects via Cloudflare Workers.

---
*Built as a comprehensive system design showcase.*
