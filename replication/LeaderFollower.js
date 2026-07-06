const fs = require("fs");
const path = require("path");

class LeaderFollower {
  constructor() {
    this.leader = path.join(
      __dirname,
      "../../data/leader.json"
    );

    this.follower = path.join(
      __dirname,
      "../../data/follower.json"
    );
  }

  write(key, value) {
    const leaderData = JSON.parse(
      fs.readFileSync(this.leader)
    );

    leaderData[key] = value;

    fs.writeFileSync(
      this.leader,
      JSON.stringify(leaderData, null, 2)
    );

    setTimeout(() => {
      const followerData = JSON.parse(
        fs.readFileSync(this.follower)
      );

      followerData[key] = value;

      fs.writeFileSync(
        this.follower,
        JSON.stringify(
          followerData,
          null,
          2
        )
      );
    }, 1000);
  }

  readLeader(key) {
    const data = JSON.parse(
      fs.readFileSync(this.leader)
    );

    return data[key];
  }

  readFollower(key) {
    const data = JSON.parse(
      fs.readFileSync(this.follower)
    );

    return data[key];
  }
}

module.exports = LeaderFollower;