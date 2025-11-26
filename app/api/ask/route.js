import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
    try {
        const { question } = await request.json();

        if (!question) {
            return NextResponse.json({ error: 'Question is required' }, { status: 400 });
        }

        const db = await open({
            filename: './bike_data.db',
            driver: sqlite3.Database,
        });

        const schema = `
      Table: trips
      Columns:
      - trip_duration (INTEGER)
      - start_station_id (INTEGER)
      - start_station_name (TEXT)
      - start_time (DATETIME)
      - stop_time (DATETIME)
      - user_type (TEXT)
      - birth_year (INTEGER)
      - trip_duration_in_min (INTEGER)
    `;

        const prompt = `
      You are an expert SQL assistant.
      Given the following SQLite table schema:
      ${schema}

      Translate the following natural language question into a valid SQL query.
      Question: "${question}"
      
      Return ONLY the SQL query. Do not include markdown formatting (like \`\`\`sql).
      Do not explain your answer.
    `;

        const completion = await openai.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'gpt-3.5-turbo',
        });

        const sqlQuery = completion.choices[0].message.content.trim();
        console.log('Generated SQL:', sqlQuery);

        // Execute the query
        const result = await db.all(sqlQuery);

        await db.close();

        return NextResponse.json({ answer: result, sql: sqlQuery });

    } catch (error) {
        console.error('Error processing request:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
    }
}
