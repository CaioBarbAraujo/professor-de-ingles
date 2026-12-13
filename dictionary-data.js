/* ============================================================================
   Dicionário Essencial Multilíngue (EN, ES, ZH, RU, IT)
   Organizado em 6 categorias práticas para iniciantes (do zero às frases)
   ============================================================================ */

window.DICTIONARY_CATEGORIES = [
  { id: 'all', label: '✨ Todas' },
  { id: 'learned', label: '🌟 Minhas / IA' },
  { id: 'greetings', label: '👋 Cumprimentos' },
  { id: 'basics', label: '👤 Verbos & Base' },
  { id: 'food', label: '🍽️ Comida & Café' },
  { id: 'travel', label: '🧭 Viagem & Lugares' },
  { id: 'time', label: '⏰ Tempo & Preço' },
  { id: 'survival', label: '🆘 Salva-Vidas' }
];

window.DICTIONARY_DATA = {
  it: [
    // Cumprimentos
    { cat: 'greetings', word: 'Ciao', pt: 'Oi / Tchau (informal)', ex: 'Ciao! Come stai oggi?', exPt: 'Oi! Como você está hoje?' },
    { cat: 'greetings', word: 'Buongiorno', pt: 'Bom dia', ex: 'Buongiorno! Un caffè, per favore.', exPt: 'Bom dia! Um café, por favor.' },
    { cat: 'greetings', word: 'Buonasera', pt: 'Boa tarde / Boa noite (ao chegar)', ex: 'Buonasera, benvenuti al ristorante!', exPt: 'Boa noite, bem-vindos ao restaurante!' },
    { cat: 'greetings', word: 'Grazie', pt: 'Obrigado(a)', ex: 'Grazie mille per il tuo aiuto!', exPt: 'Muito obrigado pela sua ajuda!' },
    { cat: 'greetings', word: 'Prego', pt: 'De nada / Por favor (ao atender)', ex: 'Grazie! — Prego, di niente.', exPt: 'Obrigado! — De nada.' },
    { cat: 'greetings', word: 'Per favore', pt: 'Por favor', ex: 'Un bicchiere d’acqua, per favore.', exPt: 'Um copo de água, por favor.' },
    { cat: 'greetings', word: 'Scusa / Mi scusi', pt: 'Desculpa / Com licença', ex: 'Mi scusi, dov’è la stazione?', exPt: 'Com licença, onde fica a estação?' },
    { cat: 'greetings', word: 'Piacere', pt: 'Prazer em conhecer', ex: 'Ciao, sono Caio. Piacere!', exPt: 'Oi, sou Caio. Prazer!' },
    { cat: 'greetings', word: 'Arrivederci', pt: 'Até logo (formal)', ex: 'Grazie di tutto, arrivederci!', exPt: 'Obrigado por tudo, até logo!' },
    // Verbos & Base
    { cat: 'basics', word: 'Sì / No', pt: 'Sim / Não', ex: 'Sì, mi piace molto l’Italia.', exPt: 'Sim, eu gosto muito da Itália.' },
    { cat: 'basics', word: 'Io / Tu', pt: 'Eu / Você', ex: 'Io sono brasiliano, e tu?', exPt: 'Eu sou brasileiro, e você?' },
    { cat: 'basics', word: 'Vorrei...', pt: 'Eu gostaria de... (muito útil!)', ex: 'Vorrei una pizza margherita.', exPt: 'Eu gostaria de uma pizza marguerita.' },
    { cat: 'basics', word: 'Mi piace', pt: 'Eu gosto', ex: 'Mi piace molto cucinare.', exPt: 'Eu gosto muito de cozinhar.' },
    { cat: 'basics', word: 'Ho / Avere', pt: 'Eu tenho / Ter', ex: 'Ho una prenotazione per stasera.', exPt: 'Eu tenho uma reserva para hoje à noite.' },
    { cat: 'basics', word: 'Voglio / Volere', pt: 'Eu quero / Querer', ex: 'Voglio imparare a parlare italiano.', exPt: 'Eu quero aprender a falar italiano.' },
    { cat: 'basics', word: 'Posso / Potere', pt: 'Eu posso / Poder', ex: 'Posso pagare con la carta?', exPt: 'Posso pagar com cartão?' },
    { cat: 'basics', word: 'Andare', pt: 'Ir', ex: 'Vado al centro domani.', exPt: 'Eu vou ao centro amanhã.' },
    // Comida & Café
    { cat: 'food', word: 'Acqua', pt: 'Água', ex: 'Vorrei dell’acqua naturale, per favore.', exPt: 'Eu gostaria de água sem gás, por favor.' },
    { cat: 'food', word: 'Caffè', pt: 'Café (espresso)', ex: 'Prendo un caffè macchiato.', exPt: 'Vou querer um café macchiato.' },
    { cat: 'food', word: 'Il conto', pt: 'A conta', ex: 'Scusi, possiamo avere il conto?', exPt: 'Com licença, podemos ver a conta?' },
    { cat: 'food', word: 'Buonissimo', pt: 'Delicioso / Muito bom', ex: 'Questo gelato è buonissimo!', exPt: 'Este sorvete está delicioso!' },
    { cat: 'food', word: 'Colazione / Pranzo / Cena', pt: 'Café da manhã / Almoço / Jantar', ex: 'A che ora è la colazione?', exPt: 'A que horas é o café da manhã?' },
    // Viagem & Lugares
    { cat: 'travel', word: 'Dov’è...?', pt: 'Onde fica...?', ex: 'Scusi, dov’è il bagno?', exPt: 'Com licença, onde fica o banheiro?' },
    { cat: 'travel', word: 'Destra / Sinistra', pt: 'Direita / Esquerda', ex: 'Gira a destra dopo il bar.', exPt: 'Vire à direita depois do bar/café.' },
    { cat: 'travel', word: 'Albergo / Hotel', pt: 'Hotel', ex: 'Il nostro albergo è vicino al centro.', exPt: 'Nosso hotel é perto do centro.' },
    { cat: 'travel', word: 'Biglietto', pt: 'Bilhete / Passagem', ex: 'Vorrei un biglietto per Roma.', exPt: 'Eu gostaria de uma passagem para Roma.' },
    // Tempo & Preço
    { cat: 'time', word: 'Quanto costa?', pt: 'Quanto custa?', ex: 'Scusi, quanto costa questa maglietta?', exPt: 'Com licença, quanto custa esta camiseta?' },
    { cat: 'time', word: 'Oggi / Domani / Ieri', pt: 'Hoje / Amanhã / Ontem', ex: 'Oggi lavoro, domani riposo.', exPt: 'Hoje eu trabalho, amanhã descanso.' },
    { cat: 'time', word: 'Adesso / Subito', pt: 'Agora / Já', ex: 'Arrivo adesso!', exPt: 'Estou chegando agora!' },
    { cat: 'time', word: 'Uno, due, tre, quattro, cinque', pt: '1, 2, 3, 4, 5', ex: 'Un tavolo per due persone, per favore.', exPt: 'Uma mesa para duas pessoas, por favor.' },
    // Salva-vidas
    { cat: 'survival', word: 'Non capisco', pt: 'Eu não entendo', ex: 'Scusa, non capisco questa parola.', exPt: 'Desculpa, não entendo esta palavra.' },
    { cat: 'survival', word: 'Può ripetere, per favore?', pt: 'Pode repetir, por favor?', ex: 'Può ripetere più lentamente, per favore?', exPt: 'Pode repetir mais devagar, por favor?' },
    { cat: 'survival', word: 'Come si dice...?', pt: 'Como se diz...?', ex: 'Come si dice "obrigado" in italiano?', exPt: 'Como se diz "obrigado" em italiano?' },
    { cat: 'survival', word: 'Sto imparando l’italiano', pt: 'Estou aprendendo italiano', ex: 'Ciao! Sto imparando l’italiano da poco.', exPt: 'Oi! Estou aprendendo italiano há pouco tempo.' }
  ],

  en: [
    // Cumprimentos
    { cat: 'greetings', word: 'Hey / Hi there', pt: 'Oi / Olá (natural)', ex: 'Hey there! How is it going?', exPt: 'Oi! Como estão as coisas?' },
    { cat: 'greetings', word: 'Good morning / evening', pt: 'Bom dia / Boa noite', ex: 'Good morning! Did you sleep well?', exPt: 'Bom dia! Você dormiu bem?' },
    { cat: 'greetings', word: 'Thanks / Appreciate it', pt: 'Obrigado / Agradeço muito', ex: 'Thanks a lot, I really appreciate it!', exPt: 'Muito obrigado, eu agradeço mesmo!' },
    { cat: 'greetings', word: 'You’re welcome / No problem', pt: 'De nada / Sem problemas', ex: 'No problem at all, happy to help!', exPt: 'Sem problemas, fico feliz em ajudar!' },
    { cat: 'greetings', word: 'Excuse me / Sorry', pt: 'Com licença / Desculpa', ex: 'Excuse me, is this seat taken?', exPt: 'Com licença, este lugar está ocupado?' },
    { cat: 'greetings', word: 'Nice to meet you', pt: 'Prazer em te conhecer', ex: 'Hi, I’m Caio. Nice to meet you!', exPt: 'Oi, sou Caio. Prazer em te conhecer!' },
    // Verbos & Base
    { cat: 'basics', word: 'Can I get...?', pt: 'Pode me ver / Eu queria... (pedidos)', ex: 'Hi! Can I get an iced coffee, please?', exPt: 'Oi! Pode me ver um café gelado, por favor?' },
    { cat: 'basics', word: 'There is / There are', pt: 'Tem / Existe(m) (não use "have"!)', ex: 'There are a lot of great restaurants here.', exPt: 'Tem muitos restaurantes ótimos aqui.' },
    { cat: 'basics', word: 'I need / I want', pt: 'Eu preciso / Eu quero', ex: 'I need to practice speaking every day.', exPt: 'Eu preciso praticar fala todo dia.' },
    { cat: 'basics', word: 'Figure out', pt: 'Descobrir / Entender como resolver', ex: 'Don’t worry, we’ll figure it out.', exPt: 'Não se preocupe, a gente vai resolver isso.' },
    { cat: 'basics', word: 'Hang out', pt: 'Passar tempo junto / Dar um rolê', ex: 'Do you wanna hang out this weekend?', exPt: 'Você quer sair / curtir nesse fim de semana?' },
    { cat: 'basics', word: 'Catch up', pt: 'Colocar o papo em dia', ex: 'Let’s grab coffee and catch up soon!', exPt: 'Vamos tomar um café e colocar o papo em dia logo!' },
    // Comida & Café
    { cat: 'food', word: 'For here or to go?', pt: 'Para comer aqui ou para viagem?', ex: 'I’ll take it to go, please.', exPt: 'Vou levar para viagem, por favor.' },
    { cat: 'food', word: 'Could we get the check?', pt: 'Podemos ver a conta?', ex: 'Excuse me, could we get the check, please?', exPt: 'Com licença, podemos ver a conta, por favor?' },
    { cat: 'food', word: 'I’m starving / I’m stuffed', pt: 'Estou morrendo de fome / Estou cheio', ex: 'Let’s grab a bite, I’m starving!', exPt: 'Vamos comer algo rápido, estou morrendo de fome!' },
    { cat: 'food', word: 'Split the bill', pt: 'Dividir a conta', ex: 'Can we split the bill between two cards?', exPt: 'Podemos dividir a conta em dois cartões?' },
    // Viagem & Lugares
    { cat: 'travel', word: 'Where is the restroom?', pt: 'Onde fica o banheiro?', ex: 'Excuse me, where is the restroom?', exPt: 'Com licença, onde fica o banheiro?' },
    { cat: 'travel', word: 'Around the corner', pt: 'Virando a esquina / Ali pertinho', ex: 'The subway station is right around the corner.', exPt: 'A estação de metrô fica bem virando a esquina.' },
    { cat: 'travel', word: 'Check in / Check out', pt: 'Entrada / Saída do hotel', ex: 'Hi, I’d like to check in under Caio.', exPt: 'Oi, gostaria de fazer check-in no nome de Caio.' },
    { cat: 'travel', word: 'Boarding pass', pt: 'Cartão de embarque', ex: 'Here is my passport and boarding pass.', exPt: 'Aqui estão meu passaporte e cartão de embarque.' },
    // Tempo & Preço
    { cat: 'time', word: 'How much is this?', pt: 'Quanto custa isso?', ex: 'Excuse me, how much is this jacket?', exPt: 'Com licença, quanto custa esta jaqueta?' },
    { cat: 'time', word: 'Today / Tomorrow / Yesterday', pt: 'Hoje / Amanhã / Ontem', ex: 'I went to the gym yesterday morning.', exPt: 'Eu fui à academia ontem de manhã.' },
    { cat: 'time', word: 'Right now / Later', pt: 'Agora mesmo / Mais tarde', ex: 'I’m busy right now, can I call you later?', exPt: 'Estou ocupado agora, posso te ligar mais tarde?' },
    // Salva-vidas
    { cat: 'survival', word: 'Could you repeat that?', pt: 'Você poderia repetir isso?', ex: 'Sorry, I missed that. Could you repeat it?', exPt: 'Desculpa, não peguei. Poderia repetir?' },
    { cat: 'survival', word: 'What does ... mean?', pt: 'O que significa ...?', ex: 'What does "rain check" mean?', exPt: 'O que significa "rain check"?' },
    { cat: 'survival', word: 'How do you say ...?', pt: 'Como se diz ...?', ex: 'How do you say "saudade" in English?', exPt: 'Como se diz "saudade" em inglês?' },
    { cat: 'survival', word: 'Could you speak a bit slower?', pt: 'Pode falar um pouco mais devagar?', ex: 'I’m still learning, could you speak a bit slower?', exPt: 'Ainda estou aprendendo, pode falar um pouco mais devagar?' }
  ],

  es: [
    // Cumprimentos
    { cat: 'greetings', word: '¡Hola! ¿Qué tal?', pt: 'Oi! Tudo bem?', ex: '¡Hola! ¿Qué tal tu semana?', exPt: 'Oi! Como está sua semana?' },
    { cat: 'greetings', word: 'Buenos días / Buenas tardes', pt: 'Bom dia / Boa tarde', ex: '¡Buenos días! ¿Cómo amaneciste?', exPt: 'Bom dia! Como você acordou?' },
    { cat: 'greetings', word: 'Muchas gracias', pt: 'Muito obrigado(a)', ex: 'Muchas gracias por tu paciencia.', exPt: 'Muito obrigado pela sua paciência.' },
    { cat: 'greetings', word: 'De nada / Con gusto', pt: 'De nada / Com prazer', ex: '¡Con gusto! Cuando necesites.', exPt: 'Com prazer! Quando precisar.' },
    { cat: 'greetings', word: 'Por favor / Perdón', pt: 'Por favor / Desculpa', ex: 'Perdón, ¿puedo hacer una pregunta?', exPt: 'Desculpa, posso fazer uma pergunta?' },
    { cat: 'greetings', word: 'Mucho gusto', pt: 'Muito prazer', ex: 'Soy Caio, ¡mucho gusto!', exPt: 'Sou Caio, muito prazer!' },
    // Verbos & Base
    { cat: 'basics', word: 'Me gusta / Me encanta', pt: 'Eu gosto / Eu adoro (não use "yo gusto"!)', ex: 'Me encanta viajar y probar comida nueva.', exPt: 'Eu adoro viajar e experimentar comida nova.' },
    { cat: 'basics', word: 'Quisiera...', pt: 'Eu gostaria de...', ex: 'Quisiera reservar una mesa para dos.', exPt: 'Eu gostaria de reservar uma mesa para dois.' },
    { cat: 'basics', word: 'Necesito / Quiero', pt: 'Eu preciso / Eu quero', ex: 'Quiero mejorar mi español.', exPt: 'Eu quero melhorar meu espanhol.' },
    { cat: 'basics', word: 'Hay', pt: 'Tem / Existe(m)', ex: 'Hay una farmacia cerca de aquí.', exPt: 'Tem uma farmácia perto daqui.' },
    { cat: 'basics', word: 'Tener / Tengo', pt: 'Ter / Eu tenho', ex: 'Tengo una reunión a las tres.', exPt: 'Eu tenho uma reunião às três.' },
    { cat: 'basics', word: 'Pasarlo bien', pt: 'Se divertir / Aproveitar', ex: 'Lo pasamos súper bien el sábado.', exPt: 'Nós nos divertimos muito no sábado.' },
    // Comida & Café
    { cat: 'food', word: 'La cuenta, por favor', pt: 'A conta, por favor', ex: 'Disculpa, ¿nos traes la cuenta, por favor?', exPt: 'Com licença, pode trazer a conta, por favor?' },
    { cat: 'food', word: '¡Qué rico! / Exquisito', pt: 'Que delícia! ("exquisito" = delicioso!)', ex: 'Este plato está exquisito, ¡qué rico!', exPt: 'Este prato está delicioso, que delícia!' },
    { cat: 'food', word: 'Agua sin gas / con gas', pt: 'Água sem gás / com gás', ex: 'Para mí un agua sin gas, por favor.', exPt: 'Para mim uma água sem gás, por favor.' },
    { cat: 'food', word: 'Desayuno / Almuerzo / Cena', pt: 'Café da manhã / Almoço / Jantar', ex: '¿Qué vas a preparar para la cena?', exPt: 'O que você vai preparar para o jantar?' },
    // Viagem & Lugares
    { cat: 'travel', word: '¿Dónde está el baño?', pt: 'Onde fica o banheiro?', ex: 'Disculpe, ¿dónde está el baño?', exPt: 'Com licença, onde fica o banheiro?' },
    { cat: 'travel', word: 'Derecha / Izquierda', pt: 'Direita / Esquerda', ex: 'Sigue recto y gira a la izquierda.', exPt: 'Siga em frente e vire à esquerda.' },
    { cat: 'travel', word: 'La calle / La esquina', pt: 'A rua / A esquina', ex: 'El café está en la próxima esquina.', exPt: 'A cafeteria fica na próxima esquina.' },
    { cat: 'travel', word: 'Pasaporte / Equipaje', pt: 'Passaporte / Bagagem', ex: 'Aquí está mi pasaporte.', exPt: 'Aqui está meu passaporte.' },
    // Tempo & Preço
    { cat: 'time', word: '¿Cuánto cuesta?', pt: 'Quanto custa?', ex: 'Disculpa, ¿cuánto cuesta esto?', exPt: 'Com licença, quanto custa isso?' },
    { cat: 'time', word: 'Hoy / Mañana / Ayer', pt: 'Hoje / Amanhã / Ontem', ex: 'Ayer fui al cine con mi novia.', exPt: 'Ontem fui ao cinema com minha namorada.' },
    { cat: 'time', word: 'Ahora / Luego / Un rato', pt: 'Agora / Depois / Um tempinho ("rato" ≠ animal!)', ex: 'Hablamos en un rato.', exPt: 'A gente se fala daqui a pouquinho.' },
    // Salva-vidas
    { cat: 'survival', word: 'No entiendo', pt: 'Não entendo', ex: 'Perdón, no entiendo esa palabra.', exPt: 'Desculpa, não entendo essa palavra.' },
    { cat: 'survival', word: '¿Puedes hablar más despacio?', pt: 'Pode falar mais devagar?', ex: 'Estoy aprendiendo, ¿puedes hablar más despacio?', exPt: 'Estou aprendendo, pode falar mais devagar?' },
    { cat: 'survival', word: '¿Cómo se dice...?', pt: 'Como se diz...?', ex: '¿Cómo se dice "sobrenome" en español? (Apellido!)', exPt: 'Como se diz "sobrenome" em espanhol? (Apellido!)' }
  ],

  zh: [
    // Cumprimentos
    { cat: 'greetings', word: '你好', rom: 'Nǐ hǎo', pt: 'Olá / Oi', ex: '你好！今天你怎么样？', exRom: 'Nǐ hǎo! Jīntiān nǐ zěnmeyàng?', exPt: 'Olá! Como você está hoje?' },
    { cat: 'greetings', word: '早上好', rom: 'Zǎoshang hǎo', pt: 'Bom dia', ex: '早上好！你喝咖啡了吗？', exRom: 'Zǎoshang hǎo! Nǐ hē kāfēi le ma?', exPt: 'Bom dia! Você já tomou café?' },
    { cat: 'greetings', word: '谢谢', rom: 'Xièxie', pt: 'Obrigado(a)', ex: '非常谢谢你的帮助！', exRom: 'Fēicháng xièxie nǐ de bāngzhù!', exPt: 'Muito obrigado pela sua ajuda!' },
    { cat: 'greetings', word: '不客气', rom: 'Bú kèqi', pt: 'De nada', ex: '谢谢！— 不客气。', exRom: 'Xièxie! — Bú kèqi.', exPt: 'Obrigado! — De nada.' },
    { cat: 'greetings', word: '对不起', rom: 'Duìbuqǐ', pt: 'Desculpa', ex: '对不起，我迟到了。', exRom: 'Duìbuqǐ, wǒ chídào le.', exPt: 'Desculpa, eu me atrasei.' },
    { cat: 'greetings', word: '请问', rom: 'Qǐngwèn', pt: 'Com licença / Posso perguntar...?', ex: '请问，洗手间在哪里？', exRom: 'Qǐngwèn, xǐshǒujiān zài nǎlǐ?', exPt: 'Com licença, onde fica o banheiro?' },
    { cat: 'greetings', word: '再见', rom: 'Zàijiàn', pt: 'Tchau / Até logo', ex: '明天见，再见！', exRom: 'Míngtiān jiàn, zàijiàn!', exPt: 'Até amanhã, tchau!' },
    // Verbos & Base
    { cat: 'basics', word: '我 / 你 / 他', rom: 'Wǒ / Nǐ / Tā', pt: 'Eu / Você / Ele(a)', ex: '我是巴西人。', exRom: 'Wǒ shì Bāxīrén.', exPt: 'Eu sou brasileiro.' },
    { cat: 'basics', word: '是 / 不是', rom: 'Shì / Bú shì', pt: 'Ser (é/sou) / Não ser', ex: '这是我的朋友。', exRom: 'Zhè shì wǒ de péngyou.', exPt: 'Este é o meu amigo.' },
    { cat: 'basics', word: '想要', rom: 'Xiǎng yào', pt: 'Querer / Gostaria de', ex: '我想要一杯冰咖啡。', exRom: 'Wǒ xiǎng yào yī bēi bīng kāfēi.', exPt: 'Eu gostaria de um café gelado.' },
    { cat: 'basics', word: '喜欢', rom: 'Xǐhuan', pt: 'Gostar', ex: '我喜欢学习中文。', exRom: 'Wǒ xǐhuan xuéxí Zhōngwén.', exPt: 'Eu gosto de estudar chinês.' },
    { cat: 'basics', word: '有 / 没有', rom: 'Yǒu / Méiyǒu', pt: 'Ter / Não ter', ex: '我有一个问题。', exRom: 'Wǒ yǒu yī gè wèntí.', exPt: 'Eu tenho uma pergunta.' },
    { cat: 'basics', word: '去', rom: 'Qù', pt: 'Ir', ex: '我明天去北京。', exRom: 'Wǒ míngtiān qù Běijīng.', exPt: 'Eu vou a Pequim amanhã.' },
    // Comida & Café
    { cat: 'food', word: '水', rom: 'Shuǐ', pt: 'Água', ex: '请给我一杯水。', exRom: 'Qǐng gěi wǒ yī bēi shuǐ.', exPt: 'Por favor, me dê um copo de água.' },
    { cat: 'food', word: '咖啡 / 茶', rom: 'Kāfēi / Chá', pt: 'Café / Chá', ex: '我想喝热茶。', exRom: 'Wǒ xiǎng hē rè chá.', exPt: 'Eu gostaria de beber chá quente.' },
    { cat: 'food', word: '好吃', rom: 'Hǎochī', pt: 'Delicioso / Gostoso', ex: '这个菜很好吃！', exRom: 'Zhège cài hěn hǎochī!', exPt: 'Este prato está muito gostoso!' },
    { cat: 'food', word: '买单', rom: 'Mǎidān', pt: 'Pagar a conta', ex: '服务员，买单！', exRom: 'Fúwùyuán, mǎidān!', exPt: 'Garçom, a conta por favor!' },
    // Viagem & Lugares
    { cat: 'travel', word: '在哪里？', rom: 'Zài nǎlǐ?', pt: 'Onde fica?', ex: '地铁站在哪里？', exRom: 'Dìtiězhàn zài nǎlǐ?', exPt: 'Onde fica a estação de metrô?' },
    { cat: 'travel', word: '酒店', rom: 'Jiǔdiàn', pt: 'Hotel', ex: '我的酒店在市中心。', exRom: 'Wǒ de jiǔdiàn zài shìzhōngxīn.', exPt: 'Meu hotel fica no centro da cidade.' },
    { cat: 'travel', word: '机场', rom: 'Jīchǎng', pt: 'Aeroporto', ex: '我要去机场。', exRom: 'Wǒ yào qù jīchǎng.', exPt: 'Eu preciso ir para o aeroporto.' },
    // Tempo & Preço
    { cat: 'time', word: '多少钱？', rom: 'Duōshao qián?', pt: 'Quanto custa?', ex: '请问，这个多少钱？', exRom: 'Qǐngwèn, zhège duōshao qián?', exPt: 'Com licença, quanto custa isto?' },
    { cat: 'time', word: '今天 / 明天 / 昨天', rom: 'Jīntiān / Míngtiān / Zuótiān', pt: 'Hoje / Amanhã / Ontem', ex: '今天天气很好。', exRom: 'Jīntiān tiānqì hěn hǎo.', exPt: 'O tempo hoje está muito bom.' },
    { cat: 'time', word: '一、二、三、四、五', rom: 'Yī, èr, sān, sì, wǔ', pt: '1, 2, 3, 4, 5', ex: '我要两个苹果。', exRom: 'Wǒ yào liǎng gè píngguǒ.', exPt: 'Eu quero duas maçãs.' },
    // Salva-vidas
    { cat: 'survival', word: '我听不懂', rom: 'Wǒ tīng bù dǒng', pt: 'Não entendi (ouvindo)', ex: '对不起，我听不懂。', exRom: 'Duìbuqǐ, wǒ tīng bù dǒng.', exPt: 'Desculpa, eu não entendi.' },
    { cat: 'survival', word: '请说慢一点', rom: 'Qǐng shuō màn yīdiǎn', pt: 'Por favor, fale mais devagar', ex: '我在学中文，请说慢一点。', exRom: 'Wǒ zài xué Zhōngwén, qǐng shuō màn yīdiǎn.', exPt: 'Estou aprendendo chinês, fale mais devagar por favor.' },
    { cat: 'survival', word: '这个用中文怎么说？', rom: 'Zhège yòng Zhōngwén zěnme shuō?', pt: 'Como se diz isso em chinês?', ex: '请问，这个用中文怎么说？', exRom: 'Qǐngwèn, zhège yòng Zhōngwén zěnme shuō?', exPt: 'Com licença, como se diz isso em chinês?' }
  ],

  ru: [
    // Cumprimentos
    { cat: 'greetings', word: 'Привет', rom: 'Privyet', pt: 'Oi (informal)', ex: 'Привет! Как у тебя дела?', exRom: 'Privyet! Kak u tebyá delá?', exPt: 'Oi! Como vão as coisas?' },
    { cat: 'greetings', word: 'Здравствуйте', rom: 'Zdrávstvuyte', pt: 'Olá (formal / educado)', ex: 'Здравствуйте! Очень приятно.', exRom: 'Zdrávstvuyte! Óchen priyátno.', exPt: 'Olá! Muito prazer.' },
    { cat: 'greetings', word: 'Доброе утро', rom: 'Dóbroye útro', pt: 'Bom dia', ex: 'Доброе утро! Как ты спал?', exRom: 'Dóbroye útro! Kak ty spal?', exPt: 'Bom dia! Como você dormiu?' },
    { cat: 'greetings', word: 'Спасибо', rom: 'Spasíbo', pt: 'Obrigado(a)', ex: 'Большое спасибо за помощь!', exRom: 'Bolshóye spasíbo za pómosch!', exPt: 'Muito obrigado pela ajuda!' },
    { cat: 'greetings', word: 'Пожалуйста', rom: 'Pazhálusta', pt: 'Por favor / De nada', ex: 'Один кофе, пожалуйста.', exRom: 'Adín kófe, pazhálusta.', exPt: 'Um café, por favor.' },
    { cat: 'greetings', word: 'Извините', rom: 'Izviníte', pt: 'Com licença / Desculpe', ex: 'Извините, где метро?', exRom: 'Izviníte, gde metró?', exPt: 'Com licença, onde fica o metrô?' },
    { cat: 'greetings', word: 'Пока / До свидания', rom: 'Paká / Da svidániya', pt: 'Tchau / Até logo', ex: 'Пока! Увидимся завтра.', exRom: 'Paká! Uvídimsya závtra.', exPt: 'Tchau! Nos vemos amanhã.' },
    // Verbos & Base
    { cat: 'basics', word: 'Да / Нет', rom: 'Da / Nyet', pt: 'Sim / Não', ex: 'Да, я согласен!', exRom: 'Da, ya saglásen!', exPt: 'Sim, eu concordo!' },
    { cat: 'basics', word: 'Я / Ты / Вы', rom: 'Ya / Ty / Vy', pt: 'Eu / Você / Senhor(a)', ex: 'Я из Бразилии.', exRom: 'Ya iz Brazílii.', exPt: 'Eu sou do Brasil.' },
    { cat: 'basics', word: 'Меня зовут...', rom: 'Menyá zovút...', pt: 'Meu nome é...', ex: 'Привет! Меня зовут Кайо.', exRom: 'Privyet! Menyá zovút Káyo.', exPt: 'Oi! Meu nome é Caio.' },
    { cat: 'basics', word: 'Я хочу...', rom: 'Ya khachú...', pt: 'Eu quero...', ex: 'Я хочу выучить русский язык.', exRom: 'Ya khachú výuchit rússkiy yazýk.', exPt: 'Eu quero aprender russo.' },
    { cat: 'basics', word: 'Мне нравится', rom: 'Mne nrávitsya', pt: 'Eu gosto', ex: 'Мне нравится эта музыка.', exRom: 'Mne nrávitsya éta múzyka.', exPt: 'Eu gosto desta música.' },
    { cat: 'basics', word: 'Можно...?', rom: 'Mózhno...?', pt: 'Posso / É possível...?', ex: 'Можно оплатить картой?', exRom: 'Mózhno aplatít kártoy?', exPt: 'Posso pagar com cartão?' },
    // Comida & Café
    { cat: 'food', word: 'Вода', rom: 'Vadá', pt: 'Água', ex: 'Воду без газа, пожалуйста.', exRom: 'Vódu bez gáza, pazhálusta.', exPt: 'Água sem gás, por favor.' },
    { cat: 'food', word: 'Кофе / Чай', rom: 'Kófe / Chay', pt: 'Café / Chá', ex: 'Я люблю чёрный кофе.', exRom: 'Ya lyublyú chyórnyy kófe.', exPt: 'Eu amo café preto.' },
    { cat: 'food', word: 'Очень вкусно!', rom: 'Óchen vkúsno!', pt: 'Muito gostoso / Delicioso!', ex: 'Спасибо, было очень вкусно!', exRom: 'Spasíbo, býlo óchen vkúsno!', exPt: 'Obrigado, estava delicioso!' },
    { cat: 'food', word: 'Счёт, пожалуйста', rom: 'Schyot, pazhálusta', pt: 'A conta, por favor', ex: 'Извините, можно счёт, пожалуйста?', exRom: 'Izviníte, mózhno schyot, pazhálusta?', exPt: 'Com licença, pode trazer a conta, por favor?' },
    // Viagem & Lugares
    { cat: 'travel', word: 'Где находится...?', rom: 'Gde nakhóditsya...?', pt: 'Onde fica...?', ex: 'Извините, где находится туалет?', exRom: 'Izviníte, gde nakhóditsya tualét?', exPt: 'Com licença, onde fica o banheiro?' },
    { cat: 'travel', word: 'Направо / Налево', rom: 'Naprávo / Nalévo', pt: 'À direita / À esquerda', ex: 'Идите прямо, потом направо.', exRom: 'Idíte pryámo, patóm naprávo.', exPt: 'Siga em frente, depois à direita.' },
    { cat: 'travel', word: 'Отель / Аэропорт', rom: 'Atél / Aerapórt', pt: 'Hotel / Aeroporto', ex: 'Наш отель в центре города.', exRom: 'Nash atél v tséntre górada.', exPt: 'Nosso hotel fica no centro da cidade.' },
    // Tempo & Preço
    { cat: 'time', word: 'Сколько стоит?', rom: 'Skólko stóit?', pt: 'Quanto custa?', ex: 'Извините, сколько это стоит?', exRom: 'Izviníte, skólko éto stóit?', exPt: 'Com licença, quanto custa isso?' },
    { cat: 'time', word: 'Сегодня / Завтра / Вчера', rom: 'Sevódnya / Závtra / Vcherá', pt: 'Hoje / Amanhã / Ontem', ex: 'Сегодня отличная погода!', exRom: 'Sevódnya atlíchnaya pagóda!', exPt: 'Hoje o tempo está ótimo!' },
    { cat: 'time', word: 'Один, два, три, четыре, пять', rom: 'Adín, dva, tri, chetýre, pyat', pt: '1, 2, 3, 4, 5', ex: 'Столик на двоих, пожалуйста.', exRom: 'Stólik na dvaíkh, pazhálusta.', exPt: 'Uma mesa para dois, por favor.' },
    // Salva-vidas
    { cat: 'survival', word: 'Я не понимаю', rom: 'Ya ne panimáyu', pt: 'Eu não entendo', ex: 'Извините, я не понимаю это слово.', exRom: 'Izviníte, ya ne panimáyu éto slóvo.', exPt: 'Desculpe, eu não entendo esta palavra.' },
    { cat: 'survival', word: 'Говорите медленнее, пожалуйста', rom: 'Gavaríte médlenneye, pazhálusta', pt: 'Fale mais devagar, por favor', ex: 'Я только учу русский, говорите медленнее.', exRom: 'Ya tólko uchú rússkiy, gavaríte médlenneye.', exPt: 'Estou começando a aprender russo, fale mais devagar.' },
    { cat: 'survival', word: 'Как сказать по-русски...?', rom: 'Kak skazát po-rússki...?', pt: 'Como se diz em russo...?', ex: 'Как сказать по-русски "obrigado"?', exRom: 'Kak skazát po-rússki "obrigado"?', exPt: 'Como se diz "obrigado" em russo?' }
  ]
};
