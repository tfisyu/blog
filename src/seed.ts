import dotenv from 'dotenv';
dotenv.config();

import { pool, initDB } from './config/db';

interface SeedPost {
	title: string;
	content: string;
	author: string;
}

const samplePosts: SeedPost[] = [
	{
		title: 'Como eles conseguiram fazer um raio-x de um papiro?',
		content:
			'os historiadores são realmente muito loucos. tudo isso pra descobrir que o filósofo favorito deles morreu de peste bubônica',
		author: 'Roberto Carlos',
	},
	{
		title: 'Numa escala de 0 a 10, o quão longe você está de realizar os seus sonhos?',
		content: 'Perguntinha existencial para quem está acordado nessa madrugada quente de verão!',
		author: 'Régis Tadeu',
	},
	{
		title: 'O amor',
		content:
			'O amor é aquilo que não podemos controlar, é o sentimento que nos faz voar. Amar é como um doce... é bem doce',
		author: 'Charlie Brown Jr.',
	},
	{
		title: 'Problemas com networking',
		content:
			'Pessoal, hoje fui a um evento tech e não consegui chegar em ninguém para trocar ideias e conseguir fazer o tão falado networking. Dicas para tímidos?',
		author: 'Lucas Vinícius',
	},
	{
		title: 'Qual é a importância de ler a documentação das coisas?',
		content:
			'Esses dias estive pensando que muitas coisas que aprendemos são pela prática. O que muda eu ficar 1 semana lendo documentações? Nem tenho paciência pra isso',
		author: 'Zé Ruela',
	},
];

const seedDatabase = async () => {
	console.log('🌱 Starting database seeding...');

	try {
		// 1. Ensure the table exists
		await initDB();

		// 2. Clear existing records & reset auto-increment ID counter
		console.log('🧹 Clearing existing posts...');
		await pool.query('TRUNCATE TABLE posts RESTART IDENTITY CASCADE;');

		// 3. Construct a multi-row parameterized INSERT query
		// e.g., INSERT INTO posts (title, content, author) VALUES ($1, $2, $3), ($4, $5, $6)...
		const values: any[] = [];
		const valuePlaceholders: string[] = [];

		samplePosts.forEach((post, index) => {
			const offset = index * 3;
			valuePlaceholders.push(`($${offset + 1}, $${offset + 2}, $${offset + 3})`);
			values.push(post.title, post.content, post.author);
		});

		const insertQuery = `
      INSERT INTO posts (title, content, author)
      VALUES ${valuePlaceholders.join(', ')}
      RETURNING id, title;
    `;

		const result = await pool.query(insertQuery, values);

		console.log(`✅ Successfully seeded ${result.rowCount} posts:`);
		result.rows.forEach((row) => {
			console.log(`   - [ID: ${row.id}] ${row.title}`);
		});
	} catch (error) {
		console.error('❌ Error during seeding:', error);
		process.exit(1);
	} finally {
		// 4. Disconnect the pool so the Node CLI script terminates
		await pool.end();
		console.log('🔌 Database connection pool closed.');
	}
};

// Execute seeding
seedDatabase();
