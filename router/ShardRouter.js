const crypto = require("crypto");

class ShardRouter {
  constructor(totalShards) {
    this.totalShards = totalShards;
  }

  hash(key) {
    const hash = crypto
      .createHash("md5")
      .update(String(key))
      .digest("hex");

    return parseInt(hash.substring(0, 8), 16);
  }

  getShard(userId) {
    const h = this.hash(userId);

    return (h % this.totalShards) + 1;
  }
}

module.exports = ShardRouter;