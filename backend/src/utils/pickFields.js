export default function pickFields(source, allowedFields) {
  return Object.fromEntries(
    Object.entries(source).filter(([field]) => allowedFields.includes(field)),
  )
}
