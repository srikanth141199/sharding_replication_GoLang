const crypto = require("crypto");

class ConsistentHash {
  constructor(vnodes = 100) {
    this.vnodes = vnodes;
    this.ring = new Map();
    this.sortedHashes = [];
    this.nodes = new Set();
  }

  hash(key) {
    const hash = crypto
      .createHash("md5")
      .update(String(key))
      .digest("hex");

    return parseInt(hash.substring(0, 8), 16);
  }

  addNode(nodeId) {
    if (this.nodes.has(nodeId)) return;

    this.nodes.add(nodeId);

    for (let i = 0; i < this.vnodes; i++) {
      const vnode = `${nodeId}-${i}`;
      const h = this.hash(vnode);

      this.ring.set(h, nodeId);
      this.sortedHashes.push(h);
    }

    this.sortedHashes.sort((a, b) => a - b);
  }

  removeNode(nodeId) {
    if (!this.nodes.has(nodeId)) return;

    this.nodes.delete(nodeId);

    for (let i = 0; i < this.vnodes; i++) {
      const vnode = `${nodeId}-${i}`;
      const h = this.hash(vnode);

      this.ring.delete(h);

      const idx = this.sortedHashes.indexOf(h);
      if (idx !== -1) {
        this.sortedHashes.splice(idx, 1);
      }
    }
  }

  getNode(key) {
    if (this.sortedHashes.length === 0) {
      return null;
    }

    const h = this.hash(key);

    let left = 0;
    let right = this.sortedHashes.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);

      if (this.sortedHashes[mid] < h) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    const index =
      left === this.sortedHashes.length
        ? 0
        : left;

    return this.ring.get(
      this.sortedHashes[index]
    );
  }
}

module.exports = ConsistentHash;