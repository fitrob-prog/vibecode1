import { Elysia } from 'elysia';
import { db } from './db';
import { users } from './db/schema';

const app = new Elysia()
  .get('/', () => {
    return {
      status: 'ok',
      message: 'Server ElysiaJS running smoothly on Bun runtime!',
      timestamp: new Date().toISOString()
    };
  })
  .get('/users', async ({ set }) => {
    try {
      const allUsers = await db.select().from(users);
      return allUsers;
    } catch (error: any) {
      set.status = 500;
      return {
        status: 'error',
        message: 'Gagal mengambil data user dari database.',
        error: error.message,
        hint: 'Pastikan koneksi database MySQL di file .env sudah dikonfigurasi dengan benar.'
      };
    }
  })
  .post('/users', async ({ body, set }) => {
    try {
      const { name, email } = body as { name: string; email: string };
      if (!name || !email) {
        set.status = 400;
        return { status: 'error', message: 'Field name dan email wajib diisi.' };
      }

      await db.insert(users).values({ name, email });
      
      return {
        status: 'success',
        message: 'User berhasil ditambahkan.'
      };
    } catch (error: any) {
      set.status = 500;
      return {
        status: 'error',
        message: 'Gagal menambahkan user baru.',
        error: error.message
      };
    }
  })
  .listen(process.env.PORT || 3000);

console.log(
  `🚀 Elysia server is running at http://${app.server?.hostname}:${app.server?.port}`
);
