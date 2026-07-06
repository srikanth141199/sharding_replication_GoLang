const fs = require("fs");
const path = require("path");
const ShardRouter = require("../router/ShardRouter");

class UserRepository {
  constructor() {
    this.router = new ShardRouter(3);
  }

  getFile(userId) {
    const shard =
      this.router.getShard(userId);

    return path.join(
      __dirname,
      `../../data/shard${shard}.json`
    );
  }

  getUser(userId) {
    const file = this.getFile(userId);

    const users = JSON.parse(
      fs.readFileSync(file, "utf8")
    );

    return users.find(
      (u) => u.id === userId
    );
  }

  createUser(user) {
    const file = this.getFile(user.id);

    const users = JSON.parse(
      fs.readFileSync(file, "utf8")
    );

    users.push(user);

    fs.writeFileSync(
      file,
      JSON.stringify(users, null, 2)
    );
  }
}

module.exports = UserRepository;