// app/(tabs)/golden_record.tsx
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react'; // Добавлены useMemo и useCallback
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  SafeAreaView, // Добавлен SafeAreaView
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Интерфейс для посланий
interface Greeting {
  id: number;
  language: string;
  nativeName: string;
  translation: string;
  description: string;
  countryCode: string;
  filename: string;
  category: 'modern' | 'ancient' | 'asian' | 'african' | 'other';
}

// Категории для фильтрации
const categories = [
  { id: 'all', name: 'Все языки', icon: 'globe-outline' },
  { id: 'modern', name: 'Современные', icon: 'mic-outline' },
  { id: 'ancient', name: 'Древние', icon: 'time-outline' },
  { id: 'asian', name: 'Азиатские', icon: 'location-outline' },
  { id: 'african', name: 'Африканские', icon: 'earth-outline' },
  { id: 'other', name: 'Прочие', icon: 'ellipsis-horizontal-outline' },
];

export default function GoldenRecordScreen() {
  // Состояния для аудиоплеера
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudioId, setCurrentAudioId] = useState<number | null>(null);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [hasError, setHasError] = useState(false);
  const [isCurrentFinished, setIsCurrentFinished] = useState(false);

  // Состояния для фильтрации и поиска
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Данные посланий (55 языков) - используем useMemo для оптимизации
  const allGreetings = useMemo<Greeting[]>(() => [
    { id: 1, language: 'Аккадский', nativeName: '𒀝𒅗𒁺𒌑', translation: 'Желаю вам полного благополучия', description: 'Один из древнейших семитских языков, использовавшийся в Месопотамии с XXIV по VIII век до н.э.', countryCode: '🏺', filename: 'Akkadian.mp3', category: 'ancient' },
    { id: 2, language: 'Минь (диалект)', nativeName: '闽南语', translation: 'Друзья из космоса, как поживаете?', description: 'Южноминьский диалект, на котором говорят в провинции Фуцзянь и на Тайване.', countryCode: '🇨🇳', filename: 'Amoy (Min dialect).mp3', category: 'asian' },
    { id: 3, language: 'Арабский', nativeName: 'العربية', translation: 'Приветствуем вас, великие существа', description: 'Один из самых распространённых языков мира, язык Корана и арабской культуры.', countryCode: '🇸🇦', filename: 'Arabic.mp3', category: 'modern' },
    { id: 4, language: 'Арамейский', nativeName: 'ܐܪܡܝܐ', translation: 'Мир вам. Да будет мир', description: 'Язык, на котором говорил Иисус Христос. Был лингва франка Ближнего Востока.', countryCode: '🏺', filename: 'Aramaic.mp3', category: 'ancient' },
    { id: 5, language: 'Армянский', nativeName: 'Հայերեն', translation: 'Всем вам, во Вселенной, мир', description: 'Один из древнейших письменных языков, созданный Месропом Маштоцем в 405 году.', countryCode: '🇦🇲', filename: 'Armenian.mp3', category: 'modern' },
    { id: 6, language: 'Бенгальский', nativeName: 'বাংলা', translation: 'Привет! Как поживаете?', description: 'Язык Бенгалии, на котором говорят более 250 миллионов человек.', countryCode: '🇧🇩', filename: 'Bengali.mp3', category: 'asian' },
    { id: 7, language: 'Бирманский', nativeName: 'မြန်မာဘာသာ', translation: 'Вы счастливы?', description: 'Официальный язык Мьянмы с уникальной письменностью, происходящей от брахми.', countryCode: '🇲🇲', filename: 'Burmese.mp3', category: 'asian' },
    { id: 8, language: 'Кантонский', nativeName: '廣東話', translation: 'Доброго здоровья. Как поживаете?', description: 'Диалект китайского языка, распространённый в Гуандуне, Гонконге и Макао.', countryCode: '🇭🇰', filename: 'Cantonese.mp3', category: 'asian' },
    { id: 9, language: 'Чешский', nativeName: 'Čeština', translation: 'Дорогие друзья, мы желаем вам всего наилучшего', description: 'Западнославянский язык с богатой литературной традицией.', countryCode: '🇨🇿', filename: 'Czech.mp3', category: 'modern' },
    { id: 10, language: 'Нидерландский', nativeName: 'Nederlands', translation: 'Сердечный привет от голландцев', description: 'Язык Нидерландов и Бельгии, родственный английскому и немецкому.', countryCode: '🇳🇱', filename: 'Dutch.mp3', category: 'modern' },
    { id: 11, language: 'Английский', nativeName: 'English', translation: 'Привет от жителей нашей планеты', description: 'Самый распространённый язык международного общения.', countryCode: '🇺🇸', filename: 'English.mp3', category: 'modern' },
    { id: 12, language: 'Французский', nativeName: 'Français', translation: 'Приветствуем всех существ в космосе', description: 'Язык дипломатии, культуры и искусства.', countryCode: '🇫🇷', filename: 'French.mp3', category: 'modern' },
    { id: 13, language: 'Немецкий', nativeName: 'Deutsch', translation: 'Сердечный привет всем', description: 'Язык немецкой философии, науки и техники.', countryCode: '🇩🇪', filename: 'German.mp3', category: 'modern' },
    { id: 14, language: 'Греческий', nativeName: 'Ελληνικά', translation: 'Приветствуем вас, существа откуда бы вы ни были', description: 'Язык с самой длинной задокументированной историей в Европе.', countryCode: '🇬🇷', filename: 'Greek.mp3', category: 'modern' },
    { id: 15, language: 'Гуджарати', nativeName: 'ગુજરાતી', translation: 'Доброго здоровья от обитателей этого мира', description: 'Язык штата Гуджарат в Индии, на котором говорил Махатма Ганди.', countryCode: '🇮🇳', filename: 'Gujarati.mp3', category: 'asian' },
    { id: 16, language: 'Иврит', nativeName: 'עברית', translation: 'Мир', description: 'Древний семитский язык, возрождённый как разговорный в XX веке.', countryCode: '🇮🇱', filename: 'Hebrew.mp3', category: 'modern' },
    { id: 17, language: 'Хинди', nativeName: 'हिन्दी', translation: 'Намасте. Приветствуем вас', description: 'Самый распространённый язык Индии, официальный язык правительства.', countryCode: '🇮🇳', filename: 'Hindi.mp3', category: 'asian' },
    { id: 18, language: 'Хеттский', nativeName: '𒉈𒅆𒇷', translation: 'Приветствуем всех богов и людей', description: 'Древнейший индоевропейский язык, известный по клинописным табличкам.', countryCode: '🏺', filename: 'Hittite.mp3', category: 'ancient' },
    { id: 19, language: 'Венгерский', nativeName: 'Magyar', translation: 'Мы сердечно приветствуем всех', description: 'Уральский язык, не связанный с соседними индоевропейскими языками.', countryCode: '🇭🇺', filename: 'Hungarian (Magyar).mp3', category: 'modern' },
    { id: 20, language: 'Язык Илья (Замбия)', nativeName: 'Ila', translation: 'Мы желаем вам всего хорошего. Приветствуем', description: 'Язык банту, на котором говорят в Замбии.', countryCode: '🇿🇲', filename: 'Ilia (Zambia).mp3', category: 'african' },
    { id: 21, language: 'Индонезийский', nativeName: 'Bahasa Indonesia', translation: 'Добрый вечер, дамы и господа. До свидания и до следующей встречи', description: 'Стандартизированный малайский язык, национальный язык Индонезии.', countryCode: '🇮🇩', filename: 'Indonesian.mp3', category: 'asian' },
    { id: 22, language: 'Итальянский', nativeName: 'Italiano', translation: 'Много приветов и поцелуев', description: 'Язык, произошедший от народной латыни, язык искусства и музыки.', countryCode: '🇮🇹', filename: 'Italian.mp3', category: 'modern' },
    { id: 23, language: 'Японский', nativeName: '日本語', translation: 'Добрый вечер, дорогие друзья. Как поживаете?', description: 'Изолированный язык с уникальной письменностью (кандзи, хирагана, катакана).', countryCode: '🇯🇵', filename: 'Japanese.mp3', category: 'asian' },
    { id: 24, language: 'Каннада', nativeName: 'ಕನ್ನಡ', translation: 'Намасте. Приветствуем вас. Да будет мир', description: 'Дравидийский язык, официальный язык штата Карнатака в Индии.', countryCode: '🇮🇳', filename: 'Kannada (Kanarese).mp3', category: 'asian' },
    { id: 25, language: 'Кечуа', nativeName: 'Kichwa', translation: 'Привет всем людям с далёких звёзд', description: 'Язык народа кечуа, наследник языка империи Инков.', countryCode: '🇵🇪', filename: 'Kechua (Quechua).mp3', category: 'other' },
    { id: 26, language: 'Корейский', nativeName: '한국어', translation: 'Как вы поживаете?', description: 'Изолированный язык с уникальным алфавитом хангыль.', countryCode: '🇰🇷', filename: 'Korean.mp3', category: 'asian' },
    { id: 27, language: 'Латынь', nativeName: 'Latina', translation: 'Приветствуем вас, кто бы вы ни были', description: 'Язык Древнего Рима, основа романских языков и научной терминологии.', countryCode: '🏛️', filename: 'Latin.mp3', category: 'ancient' },
    { id: 28, language: 'Луганда', nativeName: 'Luganda', translation: 'Приветствуем всех людей с космоса', description: 'Язык банту, распространённый в Уганде.', countryCode: '🇺🇬', filename: 'Luganda (Ganda).mp3', category: 'african' },
    { id: 29, language: 'Китайский (мандарин)', nativeName: '普通话', translation: 'Добрые друзья! Приветствуем вас! Пожалуйста, навестите нас', description: 'Стандартный китайский, самый распространённый язык в мире.', countryCode: '🇨🇳', filename: 'Mandarin Chinese.mp3', category: 'asian' },
    { id: 30, language: 'Маратхи', nativeName: 'मराठी', translation: 'Привет. Мы желаем вам счастья', description: 'Язык штата Махараштра в Индии с богатой литературой.', countryCode: '🇮🇳', filename: 'Marathi.mp3', category: 'asian' },
    { id: 31, language: 'Непальский', nativeName: 'नेपाली', translation: 'Приветствуем вас с далёкой Земли', description: 'Официальный язык Непала, индоарийский язык.', countryCode: '🇳🇵', filename: 'Nepali.mp3', category: 'asian' },
    { id: 32, language: 'Нгуни (Зулу)', nativeName: 'isiNguni', translation: 'Приветствуем вас, великие', description: 'Язык зулу, один из официальных языков ЮАР.', countryCode: '🇿🇦', filename: 'Nguni (Zulu).mp3', category: 'african' },
    { id: 33, language: 'Ньянджа', nativeName: 'Chichewa', translation: 'Как поживаете все, на звёздах?', description: 'Язык банту, официальный язык Малави.', countryCode: '🇲🇼', filename: 'Nyanja.mp3', category: 'african' },
    { id: 34, language: 'Ория', nativeName: 'ଓଡ଼ିଆ', translation: 'Привет всем. Мир во всём мире', description: 'Язык штата Одиша в Индии с округлой письменностью.', countryCode: '🇮🇳', filename: 'Oriya.mp3', category: 'asian' },
    { id: 35, language: 'Персидский', nativeName: 'فارسی', translation: 'Приветствуем существ из далёких миров', description: 'Язык с тысячелетней литературной традицией, язык поэзии.', countryCode: '🇮🇷', filename: 'Persian.mp3', category: 'modern' },
    { id: 36, language: 'Польский', nativeName: 'Polski', translation: 'Приветствуем вас, жители далёких звёзд', description: 'Западнославянский язык с богатой культурой.', countryCode: '🇵🇱', filename: 'Polish.mp3', category: 'modern' },
    { id: 37, language: 'Португальский', nativeName: 'Português', translation: 'Мир и счастье всем', description: 'Язык с самой быстрорастущей численностью носителей.', countryCode: '🇵🇹', filename: 'Portuguese.mp3', category: 'modern' },
    { id: 38, language: 'Пенджаби', nativeName: 'ਪੰਜਾਬੀ', translation: 'Добро пожаловать домой. Это приветствие от пенджабцев', description: 'Язык Пенджаба с уникальной письменностью гурмукхи.', countryCode: '🇮🇳', filename: 'Punjabi.mp3', category: 'asian' },
    { id: 39, language: 'Раджастхани', nativeName: 'राजस्थानी', translation: 'Привет всем. Мы желаем вам счастья', description: 'Язык штата Раджастхан в Индии.', countryCode: '🇮🇳', filename: 'Rajasthani.mp3', category: 'asian' },
    { id: 40, language: 'Румынский', nativeName: 'Română', translation: 'Мы приветствуем вас, жители космоса', description: 'Романский язык с сильным славянским влиянием.', countryCode: '🇷🇴', filename: 'Romanian.mp3', category: 'modern' },
    { id: 41, language: 'Русский', nativeName: 'Русский', translation: 'Здраствуйте. Приветствуем вас!', description: 'Самый распространённый славянский язык, язык великой литературы.', countryCode: '🇷🇺', filename: 'Russian.mp3', category: 'modern' },
    { id: 42, language: 'Сербский', nativeName: 'Српски', translation: 'Мы желаем вам всего наилучшего из нашего мира', description: 'Южнославянский язык с двумя письменностями (кириллица и латиница).', countryCode: '🇷🇸', filename: 'Serbian.mp3', category: 'modern' },
    { id: 43, language: 'Сингальский', nativeName: 'සිංහල', translation: 'Добро пожаловать. Приветствуем вас', description: 'Официальный язык Шри-Ланки, индоарийский язык.', countryCode: '🇱🇰', filename: 'Sinhalese.mp3', category: 'asian' },
    { id: 44, language: 'Сесото', nativeName: 'Sesotho', translation: 'Мы приветствуем вас, жители вселенной', description: 'Язык банту, один из официальных языков Лесото и ЮАР.', countryCode: '🇱🇸', filename: 'Sotho (Sesotho).mp3', category: 'african' },
    { id: 45, language: 'Испанский', nativeName: 'Español', translation: 'Привет и приветствия всем', description: 'Второй по распространённости родной язык в мире.', countryCode: '🇪🇸', filename: 'Spanish.mp3', category: 'modern' },
    { id: 46, language: 'Шумерский', nativeName: '𒅴𒂠', translation: 'Мир всем народам', description: 'Древнейший известный письменный язык, не родственный другим.', countryCode: '🏺', filename: 'Sumerian.mp3', category: 'ancient' },
    { id: 47, language: 'Шведский', nativeName: 'Svenska', translation: 'Приветствуем от имени шведов', description: 'Северогерманский язык, официальный язык Швеции.', countryCode: '🇸🇪', filename: 'Swedish.mp3', category: 'modern' },
    { id: 48, language: 'Телугу', nativeName: 'తెలుగు', translation: 'Приветствуем вас. Мы просим вас посетить нас', description: 'Дравидийский язык, один из самых распространённых в Индии.', countryCode: '🇮🇳', filename: 'Telugu.mp3', category: 'asian' },
    { id: 49, language: 'Тайский', nativeName: 'ภาษาไทย', translation: 'Мы в мире', description: 'Язык Таиланда с уникальной письменностью.', countryCode: '🇹🇭', filename: 'Thai.mp3', category: 'asian' },
    { id: 50, language: 'Турецкий', nativeName: 'Türkçe', translation: 'Дорогие турецкоязычные друзья, пусть утренняя заря приносит вам удачу', description: 'Тюркский язык, прошедший радикальную реформу письменности.', countryCode: '🇹🇷', filename: 'Turkish.mp3', category: 'modern' },
    { id: 51, language: 'Украинский', nativeName: 'Українська', translation: 'Приветствуем вас из нашего мира', description: 'Восточнославянский язык с богатой фольклорной традицией.', countryCode: '🇺🇦', filename: 'Ukrainian.mp3', category: 'modern' },
    { id: 52, language: 'Урду', nativeName: 'اردو', translation: 'Мир вам. Мы, жители Земли, шлём вам привет', description: 'Язык, родственный хинди, но с персидско-арабской письменностью.', countryCode: '🇵🇰', filename: 'Urdu.mp3', category: 'asian' },
    { id: 53, language: 'Вьетнамский', nativeName: 'Tiếng Việt', translation: 'Посылаем вам наши сердечные приветствия', description: 'Австроазиатский язык с латинской письменностью и тонами.', countryCode: '🇻🇳', filename: 'Vietnamese.mp3', category: 'asian' },
    { id: 54, language: 'Валлийский', nativeName: 'Cymraeg', translation: 'Здоровья и счастья всем вам', description: 'Кельтский язык, один из старейших в Европе.', countryCode: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', filename: 'Welsh.mp3', category: 'modern' },
    { id: 55, language: 'У (китайский диалект)', nativeName: '吴语', translation: 'Добрый вечер, дорогие друзья', description: 'Китайский диалект, распространённый в Шанхае и окрестностях.', countryCode: '🇨🇳', filename: 'Wu.mp3', category: 'asian' },
  ], []);

  // Фильтрация посланий с useMemo для оптимизации
  const filteredGreetings = useMemo(() => {
    let filtered = allGreetings;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(g => g.category === selectedCategory);
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(g => 
        g.language.toLowerCase().includes(query) ||
        g.nativeName.toLowerCase().includes(query) ||
        g.translation.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [selectedCategory, searchQuery, allGreetings]);

  // Карта для загрузки аудиофайлов
  const audioFilesMap = useMemo(() => ({
    'Akkadian.mp3': require('@/assets/sounds/Akkadian.mp3'),
    'Amoy (Min dialect).mp3': require('@/assets/sounds/Amoy (Min dialect).mp3'),
    'Arabic.mp3': require('@/assets/sounds/Arabic.mp3'),
    'Aramaic.mp3': require('@/assets/sounds/Aramaic.mp3'),
    'Armenian.mp3': require('@/assets/sounds/Armenian.mp3'),
    'Bengali.mp3': require('@/assets/sounds/Bengali.mp3'),
    'Burmese.mp3': require('@/assets/sounds/Burmese.mp3'),
    'Cantonese.mp3': require('@/assets/sounds/Cantonese.mp3'),
    'Czech.mp3': require('@/assets/sounds/Czech.mp3'),
    'Dutch.mp3': require('@/assets/sounds/Dutch.mp3'),
    'English.mp3': require('@/assets/sounds/English.mp3'),
    'French.mp3': require('@/assets/sounds/French.mp3'),
    'German.mp3': require('@/assets/sounds/German.mp3'),
    'Greek.mp3': require('@/assets/sounds/Greek.mp3'),
    'Gujarati.mp3': require('@/assets/sounds/Gujarati.mp3'),
    'Hebrew.mp3': require('@/assets/sounds/Hebrew.mp3'),
    'Hindi.mp3': require('@/assets/sounds/Hindi.mp3'),
    'Hittite.mp3': require('@/assets/sounds/Hittite.mp3'),
    'Hungarian (Magyar).mp3': require('@/assets/sounds/Hungarian (Magyar).mp3'),
    'Ilia (Zambia).mp3': require('@/assets/sounds/Ila (Zambia).mp3'),
    'Indonesian.mp3': require('@/assets/sounds/Indonesian.mp3'),
    'Italian.mp3': require('@/assets/sounds/Italian.mp3'),
    'Japanese.mp3': require('@/assets/sounds/Japanese.mp3'),
    'Kannada (Kanarese).mp3': require('@/assets/sounds/Kannada (Kanarese).mp3'),
    'Kechua (Quechua).mp3': require('@/assets/sounds/Kechua (Quechua).mp3'),
    'Korean.mp3': require('@/assets/sounds/Korean.mp3'),
    'Latin.mp3': require('@/assets/sounds/Latin.mp3'),
    'Luganda (Ganda).mp3': require('@/assets/sounds/Luganda (Ganda).mp3'),
    'Mandarin Chinese.mp3': require('@/assets/sounds/Mandarin Chinese.mp3'),
    'Marathi.mp3': require('@/assets/sounds/Marathi.mp3'),
    'Nepali.mp3': require('@/assets/sounds/Nepali.mp3'),
    'Nguni (Zulu).mp3': require('@/assets/sounds/Nguni (Zulu).mp3'),
    'Nyanja.mp3': require('@/assets/sounds/Nyanja.mp3'),
    'Oriya.mp3': require('@/assets/sounds/Oriya.mp3'),
    'Persian.mp3': require('@/assets/sounds/Persian.mp3'),
    'Polish.mp3': require('@/assets/sounds/Polish.mp3'),
    'Portuguese.mp3': require('@/assets/sounds/Portuguese.mp3'),
    'Punjabi.mp3': require('@/assets/sounds/Punjabi.mp3'),
    'Rajasthani.mp3': require('@/assets/sounds/Rajasthani.mp3'),
    'Romanian.mp3': require('@/assets/sounds/Romanian.mp3'),
    'Russian.mp3': require('@/assets/sounds/Russian.mp3'),
    'Serbian.mp3': require('@/assets/sounds/Serbian.mp3'),
    'Sinhalese.mp3': require('@/assets/sounds/Sinhalese.mp3'),
    'Sotho (Sesotho).mp3': require('@/assets/sounds/Sotho (Sesotho).mp3'),
    'Spanish.mp3': require('@/assets/sounds/Spanish.mp3'),
    'Sumerian.mp3': require('@/assets/sounds/Sumerian.mp3'),
    'Swedish.mp3': require('@/assets/sounds/Swedish.mp3'),
    'Telugu.mp3': require('@/assets/sounds/Telugu.mp3'),
    'Thai.mp3': require('@/assets/sounds/Thai.mp3'),
    'Turkish.mp3': require('@/assets/sounds/Turkish.mp3'),
    'Ukrainian.mp3': require('@/assets/sounds/Ukrainian.mp3'),
    'Urdu.mp3': require('@/assets/sounds/Urdu.mp3'),
    'Vietnamese.mp3': require('@/assets/sounds/Vietnamese.mp3'),
    'Welsh.mp3': require('@/assets/sounds/Welsh.mp3'),
    'Wu.mp3': require('@/assets/sounds/Wu.mp3'),
  }), []);

  // Очистка звука с useCallback
  const cleanupSound = useCallback(async () => {
    try {
      if (sound) {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          await sound.stopAsync();
          await sound.unloadAsync();
        }
        setSound(null);
      }
    } catch (error) {
      console.log('Ошибка при очистке звука:', error);
    }
  }, [sound]);

  // Обработчик статуса воспроизведения с useCallback
  const onPlaybackStatusUpdate = useCallback((status: any) => {
    if (status.isLoaded) {
      setPlaybackDuration(status.durationMillis || 0);
      setPlaybackPosition(status.positionMillis || 0);
      
      if (status.didJustFinish) {
        setIsPlaying(false);
        setIsCurrentFinished(true);
        setPlaybackPosition(status.durationMillis || 0);
      }
    }
  }, []);

  // Воспроизведение аудио с useCallback
  const playAudio = useCallback(async (greeting: Greeting) => {
    try {
      // Если уже играет этот трек
      if (currentAudioId === greeting.id && sound) {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          // Если трек закончился - начинаем сначала
          if (isCurrentFinished || Math.abs(playbackPosition - playbackDuration) < 100) {
            await sound.setPositionAsync(0);
            await sound.playAsync();
            setIsPlaying(true);
            setIsCurrentFinished(false);
            Haptics.selectionAsync();
            return;
          }
          
          // Иначе переключаем паузу/воспроизведение
          if (isPlaying) {
            await sound.pauseAsync();
            setIsPlaying(false);
          } else {
            await sound.playAsync();
            setIsPlaying(true);
          }
          Haptics.selectionAsync();
          return;
        }
      }

      // Останавливаем текущее воспроизведение
      await cleanupSound();
      
      setIsLoading(true);
      setCurrentAudioId(greeting.id);
      setHasError(false);
      setIsCurrentFinished(false);

      // Получаем путь к аудиофайлу
      const audioSource = audioFilesMap[greeting.filename as keyof typeof audioFilesMap];
      
      if (!audioSource) {
        throw new Error(`Аудиофайл ${greeting.filename} не найден`);
      }

      // Создаем звуковой объект
      const { sound: newSound } = await Audio.Sound.createAsync(
        audioSource,
        {
          shouldPlay: true,
          volume,
          isLooping: false,
        },
        onPlaybackStatusUpdate
      );

      setSound(newSound);
      setIsPlaying(true);
      Haptics.selectionAsync();

    } catch (error) {
      console.error('Ошибка воспроизведения:', error);
      setHasError(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCurrentAudioId(null);
    } finally {
      setIsLoading(false);
    }
  }, [sound, currentAudioId, isPlaying, isCurrentFinished, playbackPosition, playbackDuration, cleanupSound, volume, onPlaybackStatusUpdate, audioFilesMap]);

  // Пауза/возобновление с useCallback
  const togglePlayPause = useCallback(async () => {
    if (!sound || !currentAudioId) return;

    try {
      const status = await sound.getStatusAsync();
      if (!status.isLoaded) return;

      // Если трек закончился - начинаем сначала
      if (isCurrentFinished || Math.abs(playbackPosition - playbackDuration) < 100) {
        await sound.setPositionAsync(0);
        await sound.playAsync();
        setIsPlaying(true);
        setIsCurrentFinished(false);
        Haptics.selectionAsync();
        return;
      }

      if (isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.playAsync();
        setIsPlaying(true);
      }
      Haptics.selectionAsync();
    } catch (error) {
      console.error('Ошибка при переключении паузы:', error);
      setHasError(true);
    }
  }, [sound, currentAudioId, isCurrentFinished, playbackPosition, playbackDuration, isPlaying]);

  // Перемотка с useCallback
  const seekAudio = useCallback(async (position: number) => {
    if (!sound) return;

    try {
      const status = await sound.getStatusAsync();
      if (status.isLoaded) {
        const newPosition = Math.max(0, Math.min(position, playbackDuration));
        await sound.setPositionAsync(newPosition);
        setPlaybackPosition(newPosition);
        setIsCurrentFinished(false);
      }
    } catch (error) {
      console.error('Ошибка при перемотке:', error);
    }
  }, [sound, playbackDuration]);

  // Изменение громкости с useCallback
  const changeVolume = useCallback(async (value: number) => {
    setVolume(value);
    if (sound) {
      try {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          await sound.setVolumeAsync(value);
        }
      } catch (error) {
        console.error('Ошибка при изменении громкости:', error);
      }
    }
  }, [sound]);

  // Форматирование времени
  const formatTime = useCallback((millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      cleanupSound();
    };
  }, [cleanupSound]);

  // Рендер элемента списка с useCallback
  const renderGreetingItem = useCallback(({ item }: { item: Greeting }) => {
    const isCurrent = currentAudioId === item.id;
    
    return (
      <TouchableOpacity
        style={[
          styles.greetingCard,
          isCurrent && styles.greetingCardActive,
        ]}
        onPress={() => playAudio(item)}
        disabled={isLoading && isCurrent}
        activeOpacity={0.7}
      >
        <View style={styles.greetingHeader}>
          <View style={styles.flagContainer}>
            <Text style={styles.flagEmoji}>{item.countryCode}</Text>
          </View>
          <View style={styles.greetingInfo}>
            <Text style={styles.greetingLanguage}>{item.language}</Text>
            <Text style={styles.greetingNative}>{item.nativeName}</Text>
          </View>
          <View style={styles.playButtonContainer}>
            {isLoading && isCurrent ? (
              <ActivityIndicator size="small" color="#48C9FF" />
            ) : (
              <Ionicons
                name={
                  isCurrent && isPlaying 
                    ? "pause-circle" 
                    : "play-circle"
                }
                size={32}
                color={isCurrent ? "#48C9FF" : "#A0A0C0"}
              />
            )}
          </View>
        </View>
        <Text style={styles.greetingTranslation}>{item.translation}</Text>
        <Text style={styles.greetingDescription}>{item.description}</Text>
        {isCurrent && (
          <View style={styles.audioProgress}>
            <Text style={styles.timeText}>{formatTime(playbackPosition)}</Text>
            <Slider
              style={styles.progressSlider}
              minimumValue={0}
              maximumValue={playbackDuration || 1}
              value={playbackPosition}
              onSlidingComplete={seekAudio}
              minimumTrackTintColor="#48C9FF"
              maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
              thumbTintColor="#48C9FF"
              thumbStyle={styles.sliderThumb}
            />
            <Text style={styles.timeText}>{formatTime(playbackDuration)}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }, [currentAudioId, isLoading, isPlaying, playbackPosition, playbackDuration, formatTime, seekAudio, playAudio]);

  // Заголовок списка
  const ListHeader = useMemo(() => (
    <>
      {/* Заголовок */}
      <LinearGradient
        colors={['#0A0E17', '#3C1A4C']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={styles.recordLogo}>
              <View style={styles.recordCenter}>
                <Ionicons name="disc" size={40} color="#FFD700" />
              </View>
              <View style={styles.recordRing} />
              <View style={styles.recordRing2} />
            </View>
          </View>
          <Text style={styles.subtitle}>ПОСЛАНИЕ ЧЕЛОВЕЧЕСТВА</Text>
          <Text style={styles.title}>Золотая пластинка</Text>
          <Text style={styles.tagline}>55 приветствий на разных языках</Text>
          
          {/* Статистика */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="language-outline" size={24} color="#9D4EDD" />
              <Text style={styles.statNumber}>55</Text>
              <Text style={styles.statLabel}>языков</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="mic-outline" size={24} color="#48C9FF" />
              <Text style={styles.statNumber}>1977</Text>
              <Text style={styles.statLabel}>год запуска</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="rocket-outline" size={24} color="#FFC857" />
              <Text style={styles.statNumber}>2</Text>
              <Text style={styles.statLabel}>зонда</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Поиск и фильтры */}
      <View style={styles.filtersCard}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#A0A0C0" />
          <TextInput
            style={styles.searchInput}
            placeholder="Поиск по языкам или описанию..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={20} color="#A0A0C0" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.categoriesContainer}>
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            const count = category.id === 'all' 
              ? allGreetings.length 
              : allGreetings.filter(g => g.category === category.id).length;

            return (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  isSelected && styles.categoryButtonSelected,
                ]}
                onPress={() => {
                  setSelectedCategory(category.id);
                  Haptics.selectionAsync();
                }}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={category.icon as any} 
                  size={16} 
                  color={isSelected ? '#9D4EDD' : '#A0A0C0'} 
                />
                <Text style={[
                  styles.categoryText,
                  isSelected && styles.categoryTextSelected,
                ]}>
                  {category.name}
                </Text>
                <View style={[
                  styles.categoryBadge,
                  isSelected && styles.categoryBadgeSelected,
                ]}>
                  <Text style={styles.categoryBadgeText}>{count}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Аудиоплеер */}
      {currentAudioId && (
        <View style={styles.playerCard}>
          <View style={styles.playerHeader}>
            <View style={styles.playerTitleContainer}>
              <Ionicons name="musical-notes" size={20} color="#9D4EDD" style={styles.playerIcon} />
              <Text style={styles.playerTitle} numberOfLines={1}>
                {allGreetings.find(g => g.id === currentAudioId)?.language || ''}
              </Text>
              {isCurrentFinished && (
                <View style={styles.finishedBadge}>
                  <Ionicons name="checkmark-circle" size={12} color="#4CAF50" />
                  <Text style={styles.finishedText}>Завершено</Text>
                </View>
              )}
            </View>
            <TouchableOpacity 
              onPress={async () => {
                await cleanupSound();
                setCurrentAudioId(null);
                setIsPlaying(false);
                setPlaybackPosition(0);
                setIsCurrentFinished(false);
              }}
              style={styles.closeButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={24} color="#A0A0C0" />
            </TouchableOpacity>
          </View>

          {hasError ? (
            <View style={styles.errorContainer}>
              <Ionicons name="warning-outline" size={40} color="#FF6B6B" />
              <Text style={styles.errorText}>Ошибка загрузки аудио</Text>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={() => currentAudioId && playAudio(allGreetings.find(g => g.id === currentAudioId)!)}
              >
                <Text style={styles.retryButtonText}>Повторить</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.playerControls}>
                <TouchableOpacity 
                  style={styles.playPauseButton}
                  onPress={togglePlayPause}
                  disabled={isLoading}
                  activeOpacity={0.7}
                >
                  {isLoading ? (
                    <ActivityIndicator size="large" color="#FFFFFF" />
                  ) : (
                    <Ionicons 
                      name={isCurrentFinished ? "reload" : (isPlaying ? "pause" : "play")} 
                      size={40} 
                      color="#FFFFFF" 
                    />
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.playerProgress}>
                <Text style={styles.timeText}>{formatTime(playbackPosition)}</Text>
                <Slider
                  style={styles.playerSlider}
                  minimumValue={0}
                  maximumValue={playbackDuration || 1}
                  value={playbackPosition}
                  onSlidingComplete={seekAudio}
                  minimumTrackTintColor="#9D4EDD"
                  maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                  thumbTintColor="#9D4EDD"
                  thumbStyle={styles.sliderThumb}
                />
                <Text style={styles.timeText}>{formatTime(playbackDuration)}</Text>
              </View>

              <View style={styles.volumeControl}>
                <Ionicons name="volume-low" size={20} color="#A0A0C0" />
                <Slider
                  style={styles.volumeSlider}
                  minimumValue={0}
                  maximumValue={1}
                  value={volume}
                  onValueChange={changeVolume}
                  minimumTrackTintColor="#48C9FF"
                  maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                  thumbTintColor="#48C9FF"
                  thumbStyle={styles.sliderThumb}
                />
                <Ionicons name="volume-high" size={20} color="#A0A0C0" />
              </View>
            </>
          )}
        </View>
      )}

      {/* Заголовок списка */}
      <View style={styles.listHeader}>
        <View style={styles.listTitleRow}>
          <Text style={styles.listTitle}>
            Приветствия ({filteredGreetings.length})
          </Text>
          {(selectedCategory !== 'all' || searchQuery.trim() !== '') && (
            <TouchableOpacity 
              style={styles.resetFilterButton}
              onPress={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                Haptics.selectionAsync();
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh" size={16} color="#48C9FF" />
              <Text style={styles.resetFilterText}>Сбросить</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.listSubtitle}>
          Нажмите на язык для воспроизведения
        </Text>
      </View>
    </>
  ), [selectedCategory, searchQuery, currentAudioId, isCurrentFinished, hasError, isLoading, isPlaying, playbackPosition, playbackDuration, volume, allGreetings, filteredGreetings, formatTime, togglePlayPause, seekAudio, changeVolume, cleanupSound, playAudio]);

  // Подвал списка
  const ListFooter = useMemo(() => (
    <View style={styles.infoCard}>
      <View style={styles.infoIcon}>
        <Ionicons name="information-circle" size={32} color="#FFC857" />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoTitle}>О Золотой пластинке</Text>
        <Text style={styles.infoText}>
          На борту каждого «Вояджера» установлена позолоченная пластинка с 
          посланием внеземным цивилизациям. Помимо 55 приветствий, на ней 
          записаны звуки Земли, музыка и 115 изображений о жизни на нашей планете.
        </Text>
        <Text style={styles.infoSubtext}>
          Послание запущено в 1977 году и сейчас находится за пределами Солнечной системы.
        </Text>
      </View>
    </View>
  ), []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <FlatList
        data={filteredGreetings}
        renderItem={renderGreetingItem}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="language-outline" size={60} color="#666" />
            <Text style={styles.emptyStateText}>
              Ничего не найдено
            </Text>
            <Text style={styles.emptyStateSubtext}>
              Попробуйте изменить поисковый запрос или фильтр
            </Text>
          </View>
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={21}
        removeClippedSubviews={Platform.OS === 'android'}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },
  contentContainer: {
    paddingBottom: Platform.OS === 'ios' ? 100 : 80,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
  },
  headerContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 20,
  },
  recordLogo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  recordCenter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  recordRing2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  subtitle: {
    fontSize: 14,
    color: '#9D4EDD',
    letterSpacing: 2,
    marginBottom: 5,
    fontWeight: '600',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: '#A0A0C0',
    marginBottom: 25,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
    marginTop: 10,
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#A0A0C0',
    marginTop: 4,
    textAlign: 'center',
  },
  filtersCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(157, 78, 221, 0.1)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: '#FFFFFF',
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    width: '48%',
  },
  categoryButtonSelected: {
    backgroundColor: 'rgba(157, 78, 221, 0.1)',
    borderColor: 'rgba(157, 78, 221, 0.3)',
  },
  categoryText: {
    color: '#A0A0C0',
    fontSize: 12,
    marginLeft: 6,
    marginRight: 8,
    flex: 1,
  },
  categoryTextSelected: {
    color: '#9D4EDD',
    fontWeight: '600',
  },
  categoryBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  categoryBadgeSelected: {
    backgroundColor: 'rgba(157, 78, 221, 0.2)',
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  playerCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.8)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  playerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  playerIcon: {
    marginRight: 8,
  },
  playerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  finishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginLeft: 8,
  },
  finishedText: {
    color: '#4CAF50',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  closeButton: {
    padding: 4,
  },
  playerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  playPauseButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#9D4EDD',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  playerProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  playerSlider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  timeText: {
    color: '#A0A0C0',
    fontSize: 12,
    minWidth: 40,
    textAlign: 'center',
  },
  volumeControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  sliderThumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  listHeader: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  listTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  resetFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  resetFilterText: {
    color: '#48C9FF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  listSubtitle: {
    fontSize: 14,
    color: '#A0A0C0',
    marginTop: 5,
  },
  greetingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
    marginHorizontal: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  greetingCardActive: {
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  greetingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  flagContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  flagEmoji: {
    fontSize: 20,
  },
  greetingInfo: {
    flex: 1,
  },
  greetingLanguage: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  greetingNative: {
    fontSize: 14,
    color: '#A0A0C0',
    marginTop: 2,
  },
  playButtonContainer: {
    width: 40,
    alignItems: 'flex-end',
  },
  greetingTranslation: {
    fontSize: 14,
    color: '#B0B0D0',
    lineHeight: 20,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  greetingDescription: {
    fontSize: 12,
    color: '#8A8AAA',
    lineHeight: 16,
    marginBottom: 8,
  },
  audioProgress: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressSlider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 20,
    marginVertical: 5,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginHorizontal: 20,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 15,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#A0A0C0',
    textAlign: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 200, 87, 0.08)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 87, 0.15)',
    alignItems: 'flex-start',
  },
  infoIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 200, 87, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFC857',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#E0E0FF',
    lineHeight: 20,
    marginBottom: 8,
  },
  infoSubtext: {
    fontSize: 12,
    color: '#B0B0D0',
    fontStyle: 'italic',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    marginTop: 10,
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: 'rgba(157, 78, 221, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(157, 78, 221, 0.4)',
  },
  retryButtonText: {
    color: '#9D4EDD',
    fontSize: 14,
    fontWeight: '600',
  },
});