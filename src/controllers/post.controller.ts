import { Request, Response } from 'express';
import { Post } from '../types/post.types';
import { query } from '../config/db';

export const getAllPosts = async (req: Request, res: Response) => {
	try {
		const result = await query<Post>(`SELECT * FROM posts ORDER BY created_at DESC`);
		res.status(200).json({ success: true, data: result.rows });
	} catch (error) {
		console.error('error fetching posts: ', error);
		res.status(500).json({ success: false, message: 'server error' });
	}
};
