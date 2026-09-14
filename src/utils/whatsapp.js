export function linkWhatsapp(telefone, { nome, data, hora }) {
  const digitos = (telefone || '').replace(/\D/g, '')
  const numero = digitos.length <= 11 ? `55${digitos}` : digitos
  const [ano, mes, dia] = (data || '').split('-')
  const dataFormatada = ano ? `${dia}/${mes}/${ano}` : data
  const mensagem = `Olá ${nome}! Passando para lembrar da sua consulta na Clínica Bem Estar no dia ${dataFormatada} às ${hora}. Até breve! 😊`
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}
