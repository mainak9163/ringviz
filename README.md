# Consistent Hashing Visualizer

An interactive visual guide to understanding consistent hashing — the technique that makes distributed systems like Redis clusters, Memcached, and CDN caches scale gracefully.

## What is Consistent Hashing?

Consistent hashing is a distributed systems technique that solves a fundamental problem: **how to map data to servers in a way that minimizes disruption when servers are added or removed.**

### The Problem with Traditional Hashing

With traditional hashing (like `hash(key) % N` where N is the number of servers):

- Adding a server changes the modulus, causing **nearly all keys to remap**
- Removing a server also causes massive data movement
- This creates cache storms, database overload, and poor user experience

### The Consistent Hashing Solution

Consistent hashing maps both servers and keys onto a circular hash space (0 to 2^32-1). Each key is assigned to the first server encountered when moving clockwise around the ring.

**Key benefits:**

- When a server is added, only keys in the affected range remap
- When a server is removed, only its keys redistribute to neighbors
- Most keys stay on their original servers during changes
- Enables graceful scaling and fault tolerance

## How This Visualizer Helps

This tool lets you **see** consistent hashing in action through three progressive visualization modes:

### 1. Servers Mode (Beginner-Friendly)
Shows each physical server as a clean, colored slice of the ring. This simplified view makes it easy to understand total ownership without the complexity of virtual nodes.

### 2. Virtual Nodes Mode (The Real Structure)
Reveals the true ring structure: each server appears multiple times around the ring as "virtual nodes" or "checkpoints." This is how consistent hashing achieves smooth distribution — more virtual nodes = better load balancing.

### 3. Keys Mode (Data Placement)
Shows every key currently on the ring and where each one landed. Watch how keys cluster around virtual nodes and see the full distribution pattern.

## Features

- **Interactive Ring Controls**: Add/remove servers, adjust virtual node count, generate keys
- **Three Visualization Modes**: Progressively reveal complexity
- **Data Movement Tracking**: See exactly what percentage of keys moved after each change
- **Live Statistics**: Real-time counts for servers, virtual nodes, and keys
- **Bulk Key Generation**: Add up to 500 keys at once to test distribution
- **Demo Setup**: Load a pre-configured example to start exploring immediately

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd consistent-hashing-visualiser

# Install dependencies
npm install
# or
yarn install
# or
pnpm install
```

### Running the Application

```bash
# Development server
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Using the Visualizer

### Quick Start

1. Click **"Load example setup"** to see a working ring with 3 servers and 150 keys
2. Switch between **Servers**, **Virtual nodes**, and **Keys** modes to explore different views
3. Watch the **"Last move"** percentage to understand data movement

### Adding Servers

1. Expand the **"Add Servers"** section
2. Enter a server name (e.g., "Cache-East")
3. Adjust the **"Virtual nodes / server"** slider (default: 32)
4. Click **"Add"** to place the server on the ring

### Adding Keys

1. Expand the **"Add Keys"** section
2. For a single key: enter a value like `user:12345` and click **"Add"**
3. For bulk testing: enter a number (1-500) and click **"Generate X keys"**

### Managing Servers

1. Expand the **"Live Servers"** section
2. See each server's virtual node count and key count
3. Click the trash icon to remove a server

### Understanding the Visualization

- **Ring**: The circular hash space (0 to 1, representing 0 to 2^32-1)
- **Colored arcs**: Server ownership ranges
- **Colored dots**: Virtual node positions (Virtual mode) or key positions (Keys mode)
- **Center text**: Shows the count for the current mode

## Key Concepts Explained

### Physical Nodes (Servers)

These are the actual cache machines or database servers in your distributed system. Each physical node is assigned a unique color for visualization.

### Virtual Nodes (Checkpoints)

Each physical server is represented multiple times around the ring as virtual nodes. This serves two purposes:

1. **Load Balancing**: More virtual nodes = smoother distribution of keys
2. **Fault Tolerance**: If a server fails, its virtual nodes' keys redistribute evenly to neighbors

The default of 32 virtual nodes per server is a common starting point. Increase this for better distribution, decrease for simpler visualization.

### Keys

Keys represent data items like:
- User sessions (`session:abc123`)
- Cache entries (`user:4567:profile`)
- File identifiers (`file:document.pdf`)

Each key is hashed to a position on the ring and assigned to the first virtual node encountered clockwise.

### Data Movement

When you add or remove a server, only keys in the affected ranges remap. The visualizer shows the percentage of keys that moved, demonstrating consistent hashing's efficiency.

## Technical Details

### Hash Function

The visualizer uses a FNV-1a variant hash function with avalanche steps to ensure uniform distribution:

```typescript
// Simplified version
function hashString(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  // Avalanche steps for better distribution
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  return hash >>> 0;
}
```

### Virtual Node Generation

Virtual nodes are generated by hashing the server name with an index:

```
hash("server-name#index") for index in 0..virtualNodesCount-1
```

This ensures each virtual node gets a unique position on the ring.

### Key Assignment

Keys are assigned by finding the first virtual node clockwise from the key's hash position:

```typescript
// Find the first virtual node with position >= keyPosition
// If none found, wrap around to the first virtual node
```

## Tech Stack

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Zustand** - State management
- **D3** - Data visualization utilities

## Project Structure

```
consistent-hashing-visualiser/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Main application page
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── controls.tsx       # Server and key controls
│   └── ring-visualiser.tsx # Ring visualization
├── lib/                   # Core logic
│   ├── hashing.ts        # Hash functions
│   ├── keys.ts           # Key creation and assignment
│   ├── nodes.ts          # Node creation
│   ├── ring.ts           # Ring orchestration
│   ├── ring-ui.ts        # UI helpers
│   └── types/            # TypeScript types
└── store/                # State management
    └── use-ring-store.ts # Zustand store
```

## Learning Path

1. **Start with Servers mode** to understand the basic concept
2. **Switch to Virtual nodes mode** to see how distribution works
3. **Add a server** and watch the "Last move" percentage
4. **Remove a server** and see how keys redistribute
5. **Generate many keys** to observe distribution patterns
6. **Adjust virtual node count** to see its impact on load balancing

## Common Use Cases

Consistent hashing is used in:

- **Distributed caches**: Redis Cluster, Memcached
- **Content Delivery Networks**: Akamai, Cloudflare
- **Load balancers**: Consistent routing to backend servers
- **Distributed databases**: Cassandra, DynamoDB
- **File systems**: Distributed storage systems

## Contributing

Contributions are welcome! Areas for improvement:

- Additional hash function options
- More visualization modes
- Performance metrics
- Export/import configurations
- Educational tutorials

## License

MIT

## Resources

- [Original consistent hashing paper](https://www.akamai.com/es/es/about/our-thinking/papers/consistent-hashing) (Karger et al., 1997)
- [Redis Cluster specification](https://redis.io/docs/manual/scaling/)
- [Memcached consistent hashing](https://github.com/memcached/memcached/wiki/ConfiguringServer#consistent-hashing)

---

Built with Next.js, React, and a passion for making distributed systems concepts accessible.