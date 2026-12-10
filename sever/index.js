import express from 'express';
import cors from 'cors';
import { router } from './routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : null;

app.disable('x-powered-by');

app.use(
  cors(
    allowedOrigins
      ? {
          origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
              return callback(null, true);
            }
            return callback(new Error('Origem não permitida pelo CORS.'));
          },
        }
      : undefined
  )
);

app.use(express.json({ limit: '1mb' }));

app.use('/api', router);

// Tratamento para rotas inexistentes
app.use((req, res) => {
  res.status(404).json({
    error: `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// Middleware global de tratamento de erros
app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error('[API Error]', err);
  }

  res.status(statusCode).json({
    error: isServerError
      ? 'Erro interno do servidor.'
      : err.message || 'Erro na requisição.',
  });
});

const server = app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`\nRecebido ${signal}. Encerrando servidor com segurança...`);
  server.close(() => {
    console.log('Servidor encerrado.');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
