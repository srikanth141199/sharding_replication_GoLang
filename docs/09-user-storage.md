# Scalable User Storage for 100M Users

## 1. Requirements

### Functional Requirements

* Store 100M+ user profiles.
* Create, update, and read user information.
* Follow/unfollow users.
* Generate user feeds.

### Non-Functional Requirements

* High availability (99.99%).
* Horizontal scalability.
* Fault tolerance.
* Low latency (<100 ms).
* No single point of failure.

---

# High Level Architecture

```mermaid
flowchart TD
    U[Client] --> LB[Load Balancer]
    LB --> API[API Servers]
    API --> SR[Shard Router]
    SR --> S1[User DB Shard 1]
    SR --> S2[User DB Shard 2]
    SR --> S3[User DB Shard 3]
    SR --> SN[User DB Shard N]
```

---

# 2. Sharding Strategy

We shard users by:

```text
shard = hash(user_id) % N
```

Example:

| User ID | Shard   |
| ------- | ------- |
| 1001    | Shard 1 |
| 1002    | Shard 3 |
| 1003    | Shard 2 |

---

# User Storage Workflow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Router
    participant Shard

    Client->>API: Get User(1001)
    API->>Router: getShard(1001)
    Router-->>API: Shard-1
    API->>Shard: SELECT * FROM users
    Shard-->>API: User Data
    API-->>Client: Response
```

---

# 3. Consistent Hashing

Instead of:

```text
hash(user_id) % N
```

we use a hash ring.

Benefits:

* Minimal data movement.
* Easy node addition.
* Easy node removal.
* Better scalability.

---

# Consistent Hash Ring

```mermaid
flowchart LR
    K1[User-1]
    K2[User-2]
    K3[User-3]

    N1[Shard-1]
    N2[Shard-2]
    N3[Shard-3]

    K1 --> N1
    K2 --> N2
    K3 --> N3
```

---

# Virtual Nodes

```mermaid
flowchart LR
    V1[Shard1-VNode1]
    V2[Shard1-VNode2]
    V3[Shard2-VNode1]
    V4[Shard2-VNode2]
    V5[Shard3-VNode1]
    V6[Shard3-VNode2]
```

Virtual nodes help:

* Balance data distribution.
* Avoid hot spots.
* Simplify resharding.

---

# 4. Replication Topology

Every shard has:

* 1 Leader
* 2 Followers

```mermaid
flowchart TD
    L[Leader]
    L --> F1[Follower 1]
    L --> F2[Follower 2]
```

---

# Read and Write Flow

```mermaid
sequenceDiagram
    participant Client
    participant Leader
    participant Follower

    Client->>Leader: Write User
    Leader-->>Client: Success
    Leader->>Follower: Replicate

    Client->>Follower: Read User
    Follower-->>Client: User Data
```

---

# Replication Architecture

```mermaid
flowchart TD
    U[API Server]
    U --> L1[Leader]

    L1 --> F11[Follower-1]
    L1 --> F12[Follower-2]

    U --> F11
    U --> F12
```

---

# 5. Consistency Choice

### User Profile

Consistency requirement:

```text
Strong Consistency
```

Reason:

If a user changes:

* Email
* Password
* Phone Number

all reads should immediately return the latest data.

---

### Social Feed

Consistency requirement:

```text
Eventual Consistency
```

Reason:

A delay of a few seconds is acceptable.

---

# 6. Hot Shard Mitigation

Problem:

A celebrity user:

```text
50 Million Followers
```

can overload one shard.

---

## Solution 1: Caching

```mermaid
flowchart TD
    User --> CDN
    CDN --> Redis
    Redis --> Database
```

Most reads come from Redis.

---

## Solution 2: Read Replicas

```mermaid
flowchart TD
    Leader --> F1
    Leader --> F2
    Leader --> F3
    Leader --> F4
```

---

## Solution 3: Fan-Out on Read

Instead of pushing posts to:

```text
50M timelines
```

store only:

```text
celebrity_id → posts
```

Generate feed when followers open the app.

---

# Celebrity Feed Workflow

```mermaid
sequenceDiagram
    participant User
    participant FeedService
    participant Cache
    participant PostDB

    User->>FeedService: Open Feed
    FeedService->>Cache: Check Feed

    alt Cache Miss
        FeedService->>PostDB: Fetch Celebrity Posts
        PostDB-->>FeedService: Posts
        FeedService-->>User: Feed
    else Cache Hit
        Cache-->>FeedService: Feed
        FeedService-->>User: Feed
    end
```

---

# 7. Database Schema

## Users Table

```text
users
-----
id (PK)
name
email
bio
created_at
updated_at
```

---

# 8. Failure Handling

## Leader Failure

```mermaid
flowchart TD
    Leader --> Crash[Leader Crash]
    Crash --> Elect[Leader Election]
    Elect --> NewLeader[Promote Follower]
```

Steps:

1. Detect leader failure.
2. Elect a new leader.
3. Redirect traffic.
4. Resume replication.

---

# Final Architecture

```mermaid
flowchart TD

Client --> LB
LB --> API

API --> Router

Router --> Shard1
Router --> Shard2
Router --> Shard3
Router --> ShardN

Shard1 --> Redis
Shard2 --> Redis
Shard3 --> Redis
ShardN --> Redis

Shard1 --> Replica1
Shard2 --> Replica2
Shard3 --> Replica3
ShardN --> ReplicaN
```

---

# Final Design Decisions

| Component         | Choice                  |
| ----------------- | ----------------------- |
| Sharding          | Consistent Hashing      |
| Replication       | Leader-Follower         |
| User Profile      | Strong Consistency      |
| Social Feed       | Eventual Consistency    |
| Cache             | Redis                   |
| Hot User Handling | Cache + Fan-Out on Read |
| Scaling           | Horizontal              |

