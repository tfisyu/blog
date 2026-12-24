import { Request, Response } from 'express';
import { CreatePostDTO, Post, UpdatePostDTO } from '../types/post.types';
import { query } from '../config/db';
import { json } from 'node:stream/consumers';

export const getAllPosts = async (req: Request, res: Response) => {
	try {
		const result = await query<Post>(`SELECT * FROM posts ORDER BY created_at DESC`);
		res.status(200).json({ success: true, data: result.rows });
	} catch (error) {
		console.error('error fetching posts: ', error);
		res.status(500).json({ success: false, message: 'server error' });
	}
};

export const getPostById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		const result = await query<Post>(`SELECT * FROM posts WHERE id = $1`, [id]);
		if ((result.rows, length === 0)) {
			res.status(404).json({ success: false, message: 'post not found' });
		}

		res.status(200).json({ success: true, data: result.rows[0] });
	} catch (error) {
		console.error('error fetching post: ', error);
		res.status(500).json({ success: false, message: 'server error' });
	}
};

export const createPost = async (req: Request, res: Response) => {
	try {
		const { title, content, author }: CreatePostDTO = req.body;
		if (!title || !content || !author) {
			res.status(400).json({
				success: false,
				message: 'all fields are required',
			});
			return;
		}
		const insertQuery = `
			INSERT INTO posts (title, content, author)
			VALUES ($1, $2, $3)
			RETURNING *;
		`;
		const result = await query<Post>(insertQuery, [title, content, author]);
		res.status(201).json({ success: true, data: result.rows[0] });
	} catch (error) {
		console.log('error creating post: ', error);
		res.status(500).json({ success: false, message: 'server error' });
	}
};

export const updatePost = async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		const { title, content }: UpdatePostDTO = req.body;

		if (!title && !content) {
			res
				.status(400)
				.json({ success: false, message: 'either title or content should be present' });
			return;
		}
		const updatePostQuery = `
			UPDATE posts
			SET
				title = COALESCE ($1, title),
				content = COALESCE ($2, content),
				updated_at = CURRENT_TIMESTAMP
			WHERE id = $3
			RETURNING *;
		`;
		const result = await query<Post>(updatePostQuery, [title || null, content || null, id]);

		if (result.rows.length === 0) {
			res.status(404).json({
				success: false,
				message: 'the post was not found',
			});
			return;
		}
		res.status(200).json({ success: true, data: result.rows[0] });
	} catch (error) {
		console.log('error updating post: ', error);
		res.status(500).json({ success: false, message: 'server error' });
	}
};

export const deletePost = async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		const deleteQuery = `
			DELETE * FROM posts WHERE id = $1 RETURNING id
		`;

		const result = await query(deleteQuery, [id]);
		if (result.rows.length === 0) {
			res.status(400).json({
				success: false,
				message: 'post not found',
			});
			return;
		}

		res.status(201).json({ success: true, message: `post deleted successfully with id ${id}` });
	} catch (error) {
		console.error('error deleting post ', error);
		res.status(500).json({
			success: false,
			message: 'server error',
		});
	}
};
