// Здесь меняются текст, контакты и музыка. Сохраните файл в UTF-8.
window.MEDICK = {
  mailOrigin: "", // При раздельном размещении укажи HTTPS-адрес почтового сервера без пути.
  name: "Medick",
  greeting: (EN?"Hi, I’m":"Привет, я"),
  steam: "https://steamcommunity.com/profiles/76561199219932369/",
  discord: "@ghousts",

  // Две звёздочки с обеих сторон выделяют слова цветом.
  bio: [
    (EN?"I grew up on **Half-Life**. I could talk about it for hours, especially the lore and the Combine.":"На **Half-Life** я вырос. Про эту вселенную могу болтать часами. Особенно если речь о лоре или Альянсе."),
    (EN?"I love strategy games and the **Warhammer** universe. I also play Halo, CS 1.6, Arma 3 and games like that.":"Люблю стратегии и обожаю вселенную **Warhammer**. Ещё играю в Halo, CS 1.6, Arma 3 и всякое в этом духе."),
    (EN?"Always happy to meet new people. If you feel like chatting, say hi on Discord.":"Всегда рад новым знакомствам. Захочешь пообщаться — пиши в Discord.")
  ],

  // Для постоянного трека укажите, например, src: "assets/music.mp3".
  // Файл нужно положить в указанную папку самостоятельно.
  music: { src: "assets/audio/0.mp3", title: EN?"Snow at the Window":"Снег за окном", volume: 0.48 },
  lightsOn: false,
  snow: true,
  cupLines: [
    (EN?"My coffee went cold. The lore didn’t.":"Кофе остыл. Лор ещё нет."),
    (EN?"One more round, then bed. I promise.":"Ещё одна катка, и спать. Честно."),
    (EN?"Enough mana to last till morning.":"Маны хватит до утра."),
    (EN?"Coffee’s ready. Still waiting for the third game.":"Кофе уже готов. А третья часть всё ещё нет.")
  ],
  giftCaption: (EN?"Rare drop — a day off!":"Редкий дроп — выходной!")
};


