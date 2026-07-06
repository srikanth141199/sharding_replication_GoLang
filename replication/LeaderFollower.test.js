const LeaderFollower = require("./LeaderFollower");

const db = new LeaderFollower();

db.write("post1", "Hello World");

console.log(
  "Leader:",
  db.readLeader("post1")
);

console.log(
  "Follower immediately:",
  db.readFollower("post1")
);

setTimeout(() => {
  console.log(
    "Follower after 1 second:",
    db.readFollower("post1")
  );
}, 1100);