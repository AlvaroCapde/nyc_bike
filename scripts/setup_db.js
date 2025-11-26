const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse');

const DB_PATH = path.join(__dirname, '../bike_data.db');
const CSV_PATH = path.join(__dirname, '../nyc_bike_share.csv');

// Delete existing DB to start fresh
if (fs.existsSync(DB_PATH)) {
    try {
        fs.unlinkSync(DB_PATH);
        console.log('Existing database deleted.');
    } catch (err) {
        console.error('Error deleting existing database:', err);
    }
}

const db = new sqlite3.Database(DB_PATH);

const createTableQuery = `
  CREATE TABLE IF NOT EXISTS trips (
    trip_duration INTEGER,
    start_station_id INTEGER,
    start_station_name TEXT,
    start_time DATETIME,
    stop_time DATETIME,
    user_type TEXT,
    birth_year INTEGER,
    trip_duration_in_min INTEGER
  )
`;

db.serialize(() => {
    db.run(createTableQuery, (err) => {
        if (err) {
            console.error('Error creating table:', err);
            return;
        }
        console.log('Table "trips" created.');

        if (!fs.existsSync(CSV_PATH)) {
            console.error(`CSV file not found at ${CSV_PATH}. Please place the file there.`);
            return;
        }

        console.log('Starting data ingestion...');
        const stmt = db.prepare(`
      INSERT INTO trips (
        trip_duration,
        start_station_id,
        start_station_name,
        start_time,
        stop_time,
        user_type,
        birth_year,
        trip_duration_in_min
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

        let count = 0;
        fs.createReadStream(CSV_PATH)
            .pipe(parse({ columns: true, trim: true }))
            .on('data', (row) => {
                stmt.run(
                    parseInt(row['Trip Duration'], 10),
                    parseInt(row['Start Station ID'], 10),
                    row['Start Station Name'],
                    row['Start Time'],
                    row['Stop Time'],
                    row['User Type'],
                    row['Birth Year'] ? parseInt(row['Birth Year'], 10) : null,
                    parseInt(row['Trip_Duration_in_min'], 10)
                );
                count++;
                if (count % 1000 === 0) {
                    process.stdout.write(`\rInserted ${count} rows...`);
                }
            })
            .on('error', (err) => {
                console.error('Error reading CSV:', err);
            })
            .on('end', () => {
                stmt.finalize();
                console.log(`\nData ingestion complete. Total rows: ${count}`);
                db.close();
            });
    });
});
