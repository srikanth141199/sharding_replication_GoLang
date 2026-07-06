const ConsistentHash = require("./ConsistentHash");

const ch = new ConsistentHash(100);

ch.addNode("node1");
ch.addNode("node2");
ch.addNode("node3");

const before = {};

for (let i = 0; i < 10000; i++) {
  before[i] = ch.getNode(`user-${i}`);
}

ch.addNode("node4");

let moved = 0;

for (let i = 0; i < 10000; i++) {
  const after = ch.getNode(`user-${i}`);

  if (before[i] !== after) {
    moved++;
  }
}

console.log("Moved Keys:", moved);
console.log(
  "Percentage:",
  ((moved / 10000) * 100).toFixed(2) + "%"
);