import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'eduplay-backend',
  })
})

const port = Number(process.env.PORT ?? 5000)

app.listen(port, () => {
  process.stdout.write(`Backend listening on http://localhost:${port}\n`)
})
