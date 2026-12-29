// Артбуки. Добавляйте новые объекты в массив или кадры в pages.
// Пути считаются от index.html. У обложки и страниц могут быть разные файлы.
// Пейзажи располагаются поперёк разворота, квадратные и портреты — слева.
window.ARTBOOKS = [
  {
    title: "Warhammer",
    imperial: true,
    cover: "assets/books/orbit.webp",
    color: "#254376",
    mark: "orbit",
    note: (EN?"Cover me, brother.\nI hid the HUD\nto take a screenshot.":"Брат, прикрой.\nЯ выключил интерфейс,\nчтобы сделать скрин."),
    pages: [
      {
        image: "assets/books/orbit.webp",
        title: (EN?"At the Edge of Orbit":"На краю орбиты"),
        caption: (EN?"For a second, you forget the armour, the orders and just how far it is to the rally point.":"На секунду забываешь про броню, про приказ и про то, сколько там ещё до точки сбора."),
        alt: (EN?"A Space Marine in blue armour against the stars and the bright rim of a planet.":"Космодесантник в синей броне на фоне звёзд и тонкого светлого края планеты.")
      },
      {
        image: "assets/books/vaults.webp",
        title: (EN?"Under the Vaults":"Под сводами"),
        caption: (EN?"Even in all this armour I feel small here. And this is just the entrance.":"Даже в такой броне здесь чувствуешь себя маленьким. А ведь это просто вход."),
        alt: (EN?"Blue pauldrons and gold armour under towering pointed arches.":"Синие наплечники и золотые детали доспеха под высокими стрельчатыми сводами.")
      },
      {
        image: "assets/books/city.webp",
        title: (EN?"Above the City":"Над городом"),
        caption: (EN?"Where the bridges end, the fog begins. Somewhere down there, I think there are streets.":"Там, где кончаются мосты, начинается туман. Где-то внизу, кажется, есть улицы."),
        alt: (EN?"A figure at a railing overlooks golden domes, chimneys and bridges in the mist.":"Фигура у перил смотрит на золотые купола, трубы и мосты над окутанным дымкой городом.")
      }
    ]
  },
  {
    title: (EN?"Winter Evenings":"Зимние вечера"),
    cover: "assets/books/winter.webp",
    color: "#904363",
    mark: "paw",
    note: (EN?"If anyone asks,\nI’m asleep. Even if\nI’m still online.":"Если кто спросит,\nя уже сплю.\nДаже если в сети."),
    pages: [
      {
        image: "assets/books/winter.webp",
        title: (EN?"Snowcat":"Снегокот"),
        caption: (EN?"Every snowman deserves a scarf. Even the furry ones.":"У каждого снеговика должен быть шарф. Даже если у него есть шерсть."),
        alt: (EN?"White ears, red mittens and a tiny snowcat.":"Белые ушки, красные варежки и крошечный снежный кот в шарфе.")
      },
      {
        image: "assets/books/nap.webp",
        title: (EN?"Sleep Mode":"Режим сна"),
        caption: (EN?"Snuggle into a hoodie. Put the phone away. Close your eyes for exactly five minutes.":"Укутаться в худи. Убрать телефон. Закрыть глаза ровно на пять минут."),
        alt: (EN?"A white-haired character with a bow nestles into a soft collar.":"Белокурый персонаж с бантом прячется в мягком воротнике.")
      },
      {
        image: "assets/books/game.webp",
        title: (EN?"One Last Round":"Последняя катка"),
        caption: (EN?"Five minutes later. Headphones on, coffee still hot. How am I supposed to sleep?":"Пять минут спустя. Наушники на месте, кофе ещё горячий. Как тут уснуть?"),
        alt: (EN?"A focused gamer holding a controller by a moonlit window.":"Сосредоточенный игрок в наушниках держит геймпад у окна под луной.")
      }
    ]
  },
  {
    title:(EN?"Distant Light":"Дальний свет"),
    color:"#296067",
    mark:"orbit",
    cover:"assets/books/art5.webp",
    note:(EN?"Note to self.\nPack warm socks\nfor the next planet.":"Напомнить себе.\nНа следующую планету\nвзять тёплые носки."),
    pages:[
      {image:"assets/books/art4.webp",title:(EN?"At Dawn":"На рассвете"),caption:(EN?"The sun slips behind the planet. On the other side, someone is already squinting at the light.":"Солнце садится за край планеты. На другой стороне прямо сейчас кто-то щурится от света."),alt:(EN?"A golden arc above a blue planet.":"Золотая дуга над синей планетой.")},
      {image:"assets/books/art5.webp",title:(EN?"On the Ice":"На льду"),caption:(EN?"Two hours ago it was night. Then the sky turned green and started swaying like a curtain.":"Два часа назад здесь была ночь. А потом небо стало зелёным и закачалось, словно занавеска."),alt:(EN?"A traveller under the aurora beside an icy mountain.":"Путник под сиянием у ледяной горы.")},
      {image:"assets/books/art6.webp",title:(EN?"Still in Touch":"На связи"),caption:(EN?"Instead of a flight report, the satellite sent this photo. Looks like it’s doing fine.":"Вместо отчёта о полёте спутник прислал эту фотографию. Кажется, всё у него хорошо."),alt:(EN?"A golden satellite beside pink planetary rings.":"Золотой спутник у розовых колец планеты.")}
    ]
  },
  {
    title:(EN?"Snowcat":"Снегокот"),
    color:"#954132",
    mark:"paw",
    cover:"assets/books/art2.webp",
    note:(EN?"Late for the raid.\nThe cat was asleep\non my keyboard.":"Причина опоздания\nна рейд — кот спал\nна клавиатуре."),
    pages:[
      {image:"assets/books/art1.webp",title:(EN?"At the Door":"У порога"),caption:(EN?"He watched the first snowflake all the way down. To follow the next one, he had to go outside.":"Первую снежинку он проводил взглядом до земли. За второй пришлось выйти из дома."),alt:(EN?"A white kitten beneath a lantern in a snowy village.":"Белый котёнок под фонарём в заснеженной деревне.")},
      {image:"assets/books/art2.webp",title:(EN?"Caught It!":"Поймал!"),caption:(EN?"A snowflake landed right in his paw. When he opened it, only a drop remained.":"Снежинка легла точно в лапу. Когда он разжал пальцы, там была только капля."),alt:(EN?"A cat in a red scarf catches a falling snowflake.":"Кот в красном шарфе ловит снежинку на лету.")},
      {image:"assets/books/art3.webp",title:(EN?"Until Morning":"До утра"),caption:(EN?"He fell asleep by the window. By morning, the whole sill was covered in snowflakes. They came to him.":"Дома кот уснул у окна. К утру весь подоконник снаружи был в снежинках. Сами пришли."),alt:(EN?"A kitten sleeping beside a lantern.":"Спящий у фонаря белый котёнок.")}
    ]
  }
];

window.CATHEDRAL = {
  image:"assets/books/cathedral.webp",
  title:(EN?"Imperial Librarian":"Библиотекарий Империума"),
  caption:(EN?"Three symbols matched. Heresy detected — dust on the shelf.":"Три знака совпали. Ересь обнаружена — полка пыльная."),
  alt:(EN?"A Space Marine beside a golden stained glass window in a cathedral among the stars.":"Космодесантник у золотого витража в соборе среди звёзд."),
  hiddenChapter:true
};
window.SECRET_BOOK = {
  title:(EN?"A Letter from Xen":"Письмо из Зена"),color:"#225358",cover:"assets/books/portal.webp",
  pages:[{image:"assets/books/portal.webp", title:(EN?"Half-Life 3 — coming soon™":"Half-Life 3 — скоро™"),
    caption:(EN?"Three seals, one portal, no release date. Just one more game to wait for.":"Три печати, один портал, ни одной даты. Теперь осталось дождаться ещё одной игры."),
    alt:(EN?"A traveller holds a Half-Life 3 postcard among floating islands.":"Путешественница держит открытку «Half-Life 3 — скоро™» на фоне парящих островов.")}]
};

