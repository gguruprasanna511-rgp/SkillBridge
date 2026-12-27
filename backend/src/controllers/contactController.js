import ContactMessage from '../models/ContactMessage.js'

export async function createContactMessage(req, res) {
  const message = await ContactMessage.create(req.body)
  res.status(202).json({ data: { id: message.id, message: 'Your message has been received.' } })
}
