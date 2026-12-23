import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'attendee',
            CHECK (role IN ('attendee', 'organizer')),
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
);
            `);
    console.log("User Database connected successfully");

    await pool.query(`
          CREATE TABLE IF NOT EXISTS events (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          category VARCHAR(100) NOT NULL,
          date TIMESTAMP NOT NULL,
          location VARCHAR(255) NOT NULL,
          total_seats INTEGER NOT NULL CHECK (total_seats > 0),
          available_seats INTEGER NOT NULL,
          price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
          organizer_id INTEGER NOT NULL REFERENCES users(id),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CHECK (
        available_seats >= 0
        AND available_seats <= total_seats
    )
);
      `);

      console.log("Event Database connected successfully");
  } catch (error) {
    console.log(error);
  }
};

export { pool, initDB };
