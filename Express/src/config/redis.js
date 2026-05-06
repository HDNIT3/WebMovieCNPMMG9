require('dotenv').config();

const { createClient } = require("redis")

const redisClient = createClient({
    url: process.env.REDISURL
})

redisClient.on("error", (err) => console.log("Redis Client Lỗi", err))
;

(async () => {
    await redisClient.connect()
    console.log("Redis Client Kết Nối Thành Công")
})()

module.exports = redisClient