const {describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require('supertest');
const app = require("../app.js");
const mongoose = require("mongoose");

describe("Check Works Health", () => {
    it('GET /works returns 200', async () => {
        const res = await request(app).get('/works');

        assert.equal(res.statusCode, 200);
        assert.match(res.text, /Works/);
    });

    it('GET /works/your-works returns 200', async () => {
        const res = await request(app).get('/works/your-works')

        assert.equal(res.statusCode, 302 );
    });
});

describe('Successful Database Connection', () => {
    it('Connects to mongodb'), async () => {
        await mongoose.connect(process.env.MONGODB_URL);
        const conn = await mongoose.connection
        assert.ok(conn, "Connected to MongoDB Cloud");
        assert.ok(conn.readyState === 1, "Connection Ready");
    }
});