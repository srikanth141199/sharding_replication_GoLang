# Sharding Decision for Posts

## Option 1: Shard by user_id

Advantages:

* All posts of a user are stored together.
* User profile queries are fast.
* Timeline generation becomes easier.

Disadvantages:

* Celebrity users can create hot shards.
* Data distribution may become uneven.

## Option 2: Shard by post_id

Advantages:

* Excellent distribution.
* Uniform storage growth.

Disadvantages:

* Fetching all posts of a user requires querying multiple shards.

## Option 3: Shard by created_at

Advantages:

* Easy archival and cleanup.
* Efficient time-based queries.

Disadvantages:

* Latest shard receives most traffic.
* Can create hotspots.

## Final Decision

For a social platform, sharding by user_id is preferred because the most common query pattern is:

Get all posts created by a specific user.
