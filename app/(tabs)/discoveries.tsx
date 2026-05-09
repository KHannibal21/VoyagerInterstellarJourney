// app/(tabs)/discoveries.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInLeft,
  SlideInRight,
  ZoomIn
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Типы данных
type Discovery = {
  id: number;
  title: string;
  description: string;
  detailedDescription: string;
  voyager: '1' | '2' | 'both';
  year: number;
  impact: string;
  instruments: string[];
  category: 'atmosphere' | 'geology' | 'moons' | 'rings' | 'magnetic' | 'other';
};

type Planet = {
  id: number;
  name: string;
  color: string;
  distance: string;
  diameter: string;
  rotation: string;
  temperature: string;
  composition: string;
  moons: number;
  rings: string;
  visitedBy: 'both' | 'voyager1' | 'voyager2';
  image: string;
  overview: string;
  discoveries: Discovery[];
};

export default function DiscoveriesScreen() {
  const [selectedPlanet, setSelectedPlanet] = useState<number>(1);
  const [expandedDiscovery, setExpandedDiscovery] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Данные о планетах с расширенной информацией
  const planets: Planet[] = useMemo(() => [
    {
      id: 1,
      name: 'Юпитер',
      color: '#FFA726',
      distance: '5.2 а.е.',
      diameter: '139,822 км',
      rotation: '9.9 часов',
      temperature: '-145°C',
      composition: 'Водород (90%), Гелий (10%)',
      moons: 95,
      rings: 'Слабая система из пылевых колец',
      visitedBy: 'both',
      image: 'https://images.unsplash.com/photo-1630860771839-50a2b32b5f5f?q=80&w=800',
      overview: 'Крупнейшая планета Солнечной системы, газовый гигант. Его масса в 2.5 раза превышает суммарную массу всех остальных планет. Обладает мощным магнитным полем, создающим интенсивные радиационные пояса.',
      discoveries: [
        {
          id: 1,
          title: 'Вулканическая активность Ио',
          description: 'Первое обнаружение вулканов за пределами Земли',
          detailedDescription: 'Вояджеры обнаружили на Ио более 400 активных вулканов, извергающих серу и диоксид серы на высоту до 300 км. Это самая геологически активное тело в Солнечной системе. Причина - приливные силы от Юпитера и соседних спутников, которые разогревают недра Ио.',
          voyager: 'both',
          year: 1979,
          impact: 'Перевернуло представление о геологической активности спутников',
          instruments: ['Камера', 'Инфракрасный спектрометр', 'Ультрафиолетовый спектрометр'],
          category: 'moons'
        },
        {
          id: 2,
          title: 'Кольца Юпитера',
          description: 'Открытие слабой кольцевой системы',
          detailedDescription: 'Вояджер-1 обнаружил у Юпитера слабую систему колец, состоящую из пыли, выброшенной при ударах метеоритов о внутренние спутники. Кольца разделены на несколько областей: главное кольцо, ореол и два внешних "паутинных" кольца.',
          voyager: '1',
          year: 1979,
          impact: 'Изменение представления о газовых гигантах',
          instruments: ['Камера', 'Фотополяриметр'],
          category: 'rings'
        },
        {
          id: 3,
          title: 'Большое Красное Пятно',
          description: 'Детальное изучение гигантского шторма',
          detailedDescription: 'Вояджеры передали детальные снимки самого известного атмосферного образования - Большого Красного Пятна. Было установлено, что это антициклонический шторм, существующий более 350 лет. Его размеры достигают 40,000 × 14,000 км, что в 2 раза превышает диаметр Земли.',
          voyager: 'both',
          year: 1979,
          impact: 'Поняли механизмы долгоживущих атмосферных явлений',
          instruments: ['Камера', 'Инфракрасный спектрометр'],
          category: 'atmosphere'
        },
        {
          id: 4,
          title: 'Магнитное поле',
          description: 'Сильнейшее магнитное поле в Солнечной системе',
          detailedDescription: 'Измерения показали, что магнитное поле Юпитера в 14 раз сильнее земного и простирается на 7 миллионов километров. Были обнаружены интенсивные радиационные пояса, в 10,000 раз мощнее земных, представляющие опасность для космических аппаратов.',
          voyager: 'both',
          year: 1979,
          impact: 'Понимание магнитосфер газовых гигантов',
          instruments: ['Магнетометр', 'Детектор частиц'],
          category: 'magnetic'
        },
      ],
    },
    {
      id: 2,
      name: 'Сатурн',
      color: '#FFCA28',
      distance: '9.5 а.е.',
      diameter: '116,464 км',
      rotation: '10.7 часов',
      temperature: '-178°C',
      composition: 'Водород (96%), Гелий (3%)',
      moons: 146,
      rings: 'Сложная система из тысяч колец',
      visitedBy: 'both',
      image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?q=80&w=800',
      overview: 'Вторая по величине планета, знаменитая своей сложной системой колец. Обладает наименьшей плотностью среди планет - он мог бы плавать в воде, если бы нашёлся достаточно большой океан.',
      discoveries: [
        {
          id: 5,
          title: 'Структура колец',
          description: 'Сложная система из тысяч отдельных колец',
          detailedDescription: 'Вояджеры обнаружили, что кольца Сатурна состоят из тысяч отдельных колец с промежутками. Были открыты "спицы" - тёмные радиальные образования, вращающиеся в кольцах. Также обнаружены волны плотности, созданные гравитационным влиянием спутников.',
          voyager: 'both',
          year: 1980,
          impact: 'Понимание динамики планетарных колец',
          instruments: ['Камера', 'Фотополяриметр', 'Радиосистема'],
          category: 'rings'
        },
        {
          id: 6,
          title: 'Атмосфера Титана',
          description: 'Единственный спутник с плотной атмосферой',
          detailedDescription: 'Вояджер-1 обнаружил, что Титан обладает плотной атмосферой (давление в 1.5 раза выше земного), состоящей преимущественно из азота. Были обнаружены органические соединения, включая метан и этан, что делает Титан похожим на раннюю Землю.',
          voyager: '1',
          year: 1980,
          impact: 'Изменение представления о спутниках',
          instruments: ['Ультрафиолетовый спектрометр', 'Инфракрасный спектрометр'],
          category: 'moons'
        },
        {
          id: 7,
          title: 'Новые спутники',
          description: 'Открытие 3 новых спутников',
          detailedDescription: 'Вояджеры обнаружили три новых спутника: Атлас, Прометей и Пандора. Эти небольшие спутники ("спутники-пастухи") помогают формировать и поддерживать структуру колец, своим притяжением создавая резкие границы между кольцами.',
          voyager: 'both',
          year: 1980,
          impact: 'Понимание динамики системы колец',
          instruments: ['Камера'],
          category: 'moons'
        },
      ],
    },
    {
      id: 3,
      name: 'Уран',
      color: '#4FC3F7',
      distance: '19.2 а.е.',
      diameter: '50,724 км',
      rotation: '17.2 часов',
      temperature: '-224°C',
      composition: 'Водород (83%), Гелий (15%), Метан (2%)',
      moons: 27,
      rings: '11 тёмных узких колец',
      visitedBy: 'voyager2',
      image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?q=80&w=800',
      overview: 'Ледяной гигант с уникальным наклоном оси вращения - планета буквально "лежит на боку". Обладает сложной системой колец и многочисленными спутниками. Метан в атмосфере придаёт Урану характерный голубой цвет.',
      discoveries: [
        {
          id: 8,
          title: 'Наклонённая ось вращения',
          description: 'Планета вращается "лёжа на боку"',
          detailedDescription: 'Вояджер-2 подтвердил, что ось вращения Урана наклонена на 98 градусов относительно плоскости орбиты. Это приводит к уникальным сезонным изменениям - каждый полюс получает 42 года непрерывного солнечного света, затем 42 года темноты.',
          voyager: '2',
          year: 1986,
          impact: 'Понимание формирования планетных систем',
          instruments: ['Камера', 'Магнетометр'],
          category: 'other'
        },
        {
          id: 9,
          title: 'Магнитное поле Урана',
          description: 'Смещённое и наклонённое магнитное поле',
          detailedDescription: 'Было обнаружено, что магнитное поле Урана смещено от центра планеты на треть радиуса и наклонено на 59 градусов относительно оси вращения. Это создаёт сложную, меняющуюся магнитосферу, уникальную в Солнечной системе.',
          voyager: '2',
          year: 1986,
          impact: 'Новые модели магнитных полей планет',
          instruments: ['Магнетометр'],
          category: 'magnetic'
        },
        {
          id: 10,
          title: 'Система колец Урана',
          description: '11 тёмных узких колец',
          detailedDescription: 'Вояджер-2 обнаружил 11 ранее неизвестных колец, состоящих из очень тёмного материала. Кольца чрезвычайно узкие - от 1 до 100 км шириной. Были открыты два новых спутника-пастуха, которые поддерживают структуру колец.',
          voyager: '2',
          year: 1986,
          impact: 'Расширение знаний о планетарных кольцах',
          instruments: ['Камера', 'Фотополяриметр'],
          category: 'rings'
        },
      ],
    },
    {
      id: 4,
      name: 'Нептун',
      color: '#2196F3',
      distance: '30.1 а.е.',
      diameter: '49,244 км',
      rotation: '16.1 часов',
      temperature: '-214°C',
      composition: 'Водород (80%), Гелий (19%), Метан (1%)',
      moons: 14,
      rings: '5 слабых колец',
      visitedBy: 'voyager2',
      image: 'https://images.unsplash.com/photo-1630860771839-50a2b32b5f5f?q=80&w=800',
      overview: 'Самый ветреный мир в Солнечной системе. Обладает сложной атмосферой с мощными штормами. Нептун излучает в 2.6 раза больше энергии, чем получает от Солнца, что указывает на внутренний источник тепла.',
      discoveries: [
        {
          id: 11,
          title: 'Большое Тёмное Пятно',
          description: 'Гигантский шторм в атмосфере Нептуна',
          detailedDescription: 'Вояджер-2 обнаружил гигантский шторм размером с Землю, аналогичный Большому Красному Пятну Юпитера. Позже наблюдения "Хаббла" показали, что пятно исчезло, демонстрируя динамичную природу атмосферы Нептуна.',
          voyager: '2',
          year: 1989,
          impact: 'Понимание атмосферной динамики ледяных гигантов',
          instruments: ['Камера', 'Инфракрасный спектрометр'],
          category: 'atmosphere'
        },
        {
          id: 12,
          title: 'Активный Тритон',
          description: 'Гейзеры на крупнейшем спутнике',
          detailedDescription: 'На Тритоне были обнаружены активные гейзеры, извергающие азотный лед и пыль на высоту до 8 км. Это указывает на геологическую активность, возможно, вызванную приливным разогревом или остаточным внутренним теплом.',
          voyager: '2',
          year: 1989,
          impact: 'Показал геологическую активность удалённых тел',
          instruments: ['Камера', 'Ультрафиолетовый спектрометр'],
          category: 'moons'
        },
        {
          id: 13,
          title: 'Самые быстрые ветры',
          description: 'Рекордные скорости ветра в Солнечной системе',
          detailedDescription: 'Были зафиксированы скорости ветра до 2100 км/ч - самые высокие в Солнечной системе. Ветры дуют против направления вращения планеты, что создаёт уникальные атмосферные течения.',
          voyager: '2',
          year: 1989,
          impact: 'Пределы атмосферных явлений в планетологии',
          instruments: ['Камера', 'Инфракрасный спектрометр'],
          category: 'atmosphere'
        },
      ],
    },
  ], []);

  // Категории открытий
  const discoveryCategories = useMemo(() => [
    { id: 'all', name: 'Все открытия', icon: 'globe-outline', color: '#48C9FF' },
    { id: 'atmosphere', name: 'Атмосфера', icon: 'cloud-outline', color: '#4FC3F7' },
    { id: 'moons', name: 'Спутники', icon: 'moon-outline', color: '#9D4EDD' },
    { id: 'rings', name: 'Кольца', icon: 'radio-outline', color: '#FFCA28' },
    { id: 'magnetic', name: 'Магнетизм', icon: 'magnet-outline', color: '#FF5757' },
    { id: 'other', name: 'Прочее', icon: 'ellipsis-horizontal-outline', color: '#10B981' },
  ], []);

  const selectedPlanetData = planets.find(p => p.id === selectedPlanet) || planets[0];

  // Фильтруем открытия по категории
  const filteredDiscoveries = selectedPlanetData.discoveries.filter(discovery => 
    selectedCategory === 'all' || discovery.category === selectedCategory
  );

  // Статистика
  const totalDiscoveries = planets.reduce((sum, planet) => sum + planet.discoveries.length, 0);
  const visitedPlanetsCount = planets.length;
  const totalPlanets = 4;
  const visitPercentage = Math.round((visitedPlanetsCount / totalPlanets) * 100);

  // Интересные факты
  const interestingFacts = useMemo(() => [
    {
      id: 1,
      title: "Уникальная миссия",
      description: "Вояджер-2 — единственный космический аппарат, посетивший все четыре планеты-гиганта. Это стало возможным благодаря редкому параду планет, который происходит раз в 176 лет.",
      icon: "rocket-outline"
    },
    {
      id: 2,
      title: "Рекордная передача",
      description: "Данные с Вояджера-2, когда он был у Нептуна, шли до Земли 4 часа 6 минут со скоростью всего 21 килобит в секунду.",
      icon: "wifi-outline"
    },
    {
      id: 3,
      title: "Световой снимок",
      description: "Изображение всей Солнечной системы с расстояния 6 миллиардов километров, известное как «Бледно-голубая точка», стало символом хрупкости Земли.",
      icon: "camera-outline"
    },
    {
      id: 4,
      title: "Энергия на века",
      description: "Ядерные генераторы Вояджеров продолжают работать уже 45+ лет, обеспечивая питание для научных приборов и связи с Землей.",
      icon: "battery-charging-outline"
    }
  ], []);

  // Рендер факта
  const renderFact = (fact: any) => (
    <View key={fact.id} style={styles.factCard}>
      <View style={styles.factIconContainer}>
        <Ionicons name={fact.icon} size={24} color="#FFC857" />
      </View>
      <View style={styles.factTextContainer}>
        <Text style={styles.factTitle}>{fact.title}</Text>
        <Text style={styles.factDescription}>{fact.description}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Шапка */}
        <Animated.View entering={FadeIn.duration(800)}>
          <LinearGradient
            colors={['#0A0E17', '#1A2D3C']}
            style={styles.header}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerContent}>
              <Text style={styles.subtitle}>НАУЧНЫЕ ОТКРЫТИЯ ВОЯДЖЕРОВ</Text>
              <Text style={styles.title}>Великое путешествие</Text>
              <Text style={styles.tagline}>Исследование границ Солнечной системы</Text>
              
              {/* Статистика */}
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Ionicons name="planet-outline" size={20} color="#48C9FF" />
                  <Text style={styles.statNumber}>{visitedPlanetsCount}</Text>
                  <Text style={styles.statLabel}>планет изучено</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Ionicons name="bulb-outline" size={20} color="#48C9FF" />
                  <Text style={styles.statNumber}>{totalDiscoveries}</Text>
                  <Text style={styles.statLabel}>ключевых открытий</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Ionicons name="calendar-outline" size={20} color="#48C9FF" />
                  <Text style={styles.statNumber}>45+</Text>
                  <Text style={styles.statLabel}>лет миссии</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Информационный блок о миссии */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.missionInfoCard}>
          <View style={styles.missionInfoHeader}>
            <Ionicons name="information-circle-outline" size={24} color="#48C9FF" />
            <Text style={styles.missionInfoTitle}>О миссии Вояджер</Text>
          </View>
          <Text style={styles.missionInfoText}>
            Запущенные в 1977 году, аппараты Вояджер-1 и Вояджер-2 выполнили беспрецедентный 
            тур по внешним планетам Солнечной системы. Их открытия изменили наше понимание 
            газовых гигантов, их спутников и условий на границах нашей космической окрестности.
          </Text>
        </Animated.View>

        {/* Выбор планеты */}
        <Animated.View 
          entering={SlideInLeft.duration(600).delay(200)}
          style={styles.planetsSelectorContainer}
        >
          <Text style={styles.sectionTitle}>🌌 Выберите планету</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.planetsScroll}
            contentContainerStyle={styles.planetsScrollContent}
          >
            {planets.map((planet) => (
              <TouchableOpacity
                key={planet.id}
                style={[
                  styles.planetButton,
                  selectedPlanet === planet.id && styles.planetButtonSelected,
                  { borderColor: planet.color }
                ]}
                onPress={() => {
                  setSelectedPlanet(planet.id);
                  setExpandedDiscovery(null);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.planetButtonIcon, { backgroundColor: planet.color }]}>
                  <Ionicons 
                    name="planet" 
                    size={24} 
                    color="#FFFFFF" 
                  />
                </View>
                <Text style={[
                  styles.planetButtonText,
                  selectedPlanet === planet.id && styles.planetButtonTextSelected
                ]}>
                  {planet.name}
                </Text>
                <View style={[styles.planetBadge, { backgroundColor: planet.color + '30' }]}>
                  <Text style={[styles.planetBadgeText, { color: planet.color }]}>
                    {planet.visitedBy === 'both' ? 'V1+V2' : planet.visitedBy === 'voyager1' ? 'V1' : 'V2'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Детальная информация о планете */}
        <Animated.View 
          entering={SlideInRight.duration(600).delay(400)}
          style={styles.planetInfoCard}
        >
          <View style={styles.planetHeader}>
            <View style={[styles.planetColorIndicator, { backgroundColor: selectedPlanetData.color }]} />
            <View style={styles.planetHeaderContent}>
              <Text style={styles.planetName}>{selectedPlanetData.name}</Text>
              <View style={styles.planetQuickStats}>
                <View style={styles.quickStat}>
                  <Ionicons name="locate-outline" size={14} color="#A0A0C0" />
                  <Text style={styles.quickStatText}>{selectedPlanetData.distance}</Text>
                </View>
                <View style={styles.quickStat}>
                  <Ionicons name="thermometer-outline" size={14} color="#A0A0C0" />
                  <Text style={styles.quickStatText}>{selectedPlanetData.temperature}</Text>
                </View>
                <View style={styles.quickStat}>
                  <Ionicons name="moon-outline" size={14} color="#A0A0C0" />
                  <Text style={styles.quickStatText}>{selectedPlanetData.moons} лун</Text>
                </View>
              </View>
            </View>
          </View>

          <Text style={styles.planetOverview}>{selectedPlanetData.overview}</Text>

          {/* Детальные характеристики планеты */}
          <View style={styles.characteristicsGrid}>
            <View style={styles.characteristicItem}>
              <Ionicons name="expand-outline" size={18} color="#A0A0C0" />
              <Text style={styles.characteristicLabel}>Диаметр:</Text>
              <Text style={styles.characteristicValue}>{selectedPlanetData.diameter}</Text>
            </View>
            <View style={styles.characteristicItem}>
              <Ionicons name="repeat-outline" size={18} color="#A0A0C0" />
              <Text style={styles.characteristicLabel}>Вращение:</Text>
              <Text style={styles.characteristicValue}>{selectedPlanetData.rotation}</Text>
            </View>
            <View style={styles.characteristicItem}>
              <Ionicons name="water-outline" size={18} color="#A0A0C0" />
              <Text style={styles.characteristicLabel}>Состав:</Text>
              <Text style={styles.characteristicValue} numberOfLines={1}>
                {selectedPlanetData.composition}
              </Text>
            </View>
            <View style={styles.characteristicItem}>
              <Ionicons name="radio-outline" size={18} color="#A0A0C0" />
              <Text style={styles.characteristicLabel}>Кольца:</Text>
              <Text style={styles.characteristicValue} numberOfLines={1}>
                {selectedPlanetData.rings}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Фильтр категорий открытий */}
        <Animated.View entering={FadeIn.duration(500).delay(300)} style={styles.categoriesContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            {discoveryCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.id && styles.categoryButtonSelected,
                  selectedCategory === category.id && { borderColor: category.color }
                ]}
                onPress={() => setSelectedCategory(category.id)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={category.icon as any} 
                  size={18} 
                  color={selectedCategory === category.id ? category.color : '#A0A0C0'} 
                />
                <Text style={[
                  styles.categoryButtonText,
                  selectedCategory === category.id && { color: category.color }
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Открытия на планете */}
        <Animated.View entering={FadeInDown.duration(600).delay(500)} style={styles.discoveriesSection}>
          <Text style={styles.discoveriesTitle}>
            🔭 Научные открытия ({filteredDiscoveries.length})
          </Text>
          
          {filteredDiscoveries.map((discovery) => (
            <TouchableOpacity
              key={discovery.id}
              style={[
                styles.discoveryCard,
                expandedDiscovery === discovery.id && styles.discoveryCardExpanded,
              ]}
              onPress={() => setExpandedDiscovery(
                expandedDiscovery === discovery.id ? null : discovery.id
              )}
              activeOpacity={0.8}
            >
              <View style={styles.discoveryHeader}>
                <View style={styles.discoveryBadgeContainer}>
                  <View style={styles.discoveryYearBadge}>
                    <Text style={styles.discoveryYear}>{discovery.year}</Text>
                  </View>
                  <View style={[styles.voyagerBadge, { 
                    backgroundColor: discovery.voyager === 'both' ? '#9D4EDD20' : 
                                   discovery.voyager === '1' ? '#48C9FF20' : '#10B98120'
                  }]}>
                    <Ionicons 
                      name="rocket" 
                      size={12} 
                      color={discovery.voyager === 'both' ? '#9D4EDD' : 
                            discovery.voyager === '1' ? '#48C9FF' : '#10B981'} 
                    />
                    <Text style={[styles.voyagerBadgeText, {
                      color: discovery.voyager === 'both' ? '#9D4EDD' : 
                            discovery.voyager === '1' ? '#48C9FF' : '#10B981'
                    }]}>
                      Вояджер-{discovery.voyager}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.discoveryTitleContainer}>
                  <Text style={styles.discoveryCardTitle}>{discovery.title}</Text>
                  <Text style={styles.discoveryCardSubtitle}>{discovery.description}</Text>
                </View>
                
                <Ionicons 
                  name={expandedDiscovery === discovery.id ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#48C9FF" 
                />
              </View>
              
              {expandedDiscovery === discovery.id && (
                <Animated.View 
                  entering={FadeInDown.duration(300)}
                  style={styles.discoveryContent}
                >
                  <Text style={styles.discoveryDetailedDescription}>{discovery.detailedDescription}</Text>
                  
                  <View style={styles.discoveryMeta}>
                    <View style={styles.metaSection}>
                      <Text style={styles.metaTitle}>📊 Научное значение:</Text>
                      <Text style={styles.metaText}>{discovery.impact}</Text>
                    </View>
                    
                    <View style={styles.metaSection}>
                      <Text style={styles.metaTitle}>🛠️ Использованные инструменты:</Text>
                      <View style={styles.instrumentsList}>
                        {discovery.instruments.map((instrument, index) => (
                          <View key={index} style={styles.instrumentBadge}>
                            <Text style={styles.instrumentText}>{instrument}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                    
                    <View style={styles.metaSection}>
                      <Text style={styles.metaTitle}>🏷️ Категория:</Text>
                      <View style={[styles.categoryBadge, {
                        backgroundColor: discoveryCategories.find(c => c.id === discovery.category)?.color + '20'
                      }]}>
                        <Text style={[styles.categoryBadgeText, {
                          color: discoveryCategories.find(c => c.id === discovery.category)?.color
                        }]}>
                          {discoveryCategories.find(c => c.id === discovery.category)?.name}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              )}
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Интересные факты */}
        <Animated.View entering={ZoomIn.duration(600).delay(700)} style={styles.factsContainer}>
          <Text style={styles.factsTitle}>💡 Интересные факты о миссии</Text>
          {interestingFacts.map(renderFact)}
        </Animated.View>

        {/* Карта путешествия */}
        <Animated.View entering={FadeIn.duration(600).delay(800)} style={styles.journeyMapCard}>
          <Text style={styles.journeyTitle}>🗺️ Хронология великого путешествия</Text>
          
          <View style={styles.timeline}>
            {planets.map((planet, index) => (
              <View key={planet.id} style={styles.timelineItem}>
                <View style={[styles.timelineDot, { backgroundColor: planet.color }]}>
                  <Ionicons name="planet" size={16} color="#FFFFFF" />
                </View>
                <View style={styles.timelineContent}>
                  <View style={styles.timelineHeader}>
                    <Text style={styles.timelinePlanet}>{planet.name}</Text>
                    <View style={styles.timelineDistance}>
                      <Ionicons name="navigate-outline" size={12} color="#A0A0C0" />
                      <Text style={styles.timelineDistanceText}>{planet.distance}</Text>
                    </View>
                  </View>
                  <Text style={styles.timelineYear}>
                    {planet.id === 1 ? 'Март 1979' : 
                     planet.id === 2 ? 'Ноябрь 1980' : 
                     planet.id === 3 ? 'Январь 1986' : 'Август 1989'}
                  </Text>
                  <Text style={styles.timelineDescription}>
                    {planet.discoveries.length} ключевых открытий
                  </Text>
                </View>
                {index < planets.length - 1 && (
                  <View style={styles.timelineConnector} />
                )}
              </View>
            ))}
          </View>
          
          <View style={styles.journeyStats}>
            <View style={styles.journeyStat}>
              <Text style={styles.journeyStatNumber}>12</Text>
              <Text style={styles.journeyStatLabel}>лет путешествия</Text>
            </View>
            <View style={styles.journeyStatDivider} />
            <View style={styles.journeyStat}>
              <Text style={styles.journeyStatNumber}>7.5 млрд</Text>
              <Text style={styles.journeyStatLabel}>км пройдено</Text>
            </View>
            <View style={styles.journeyStatDivider} />
            <View style={styles.journeyStat}>
              <Text style={styles.journeyStatNumber}>{totalDiscoveries}</Text>
              <Text style={styles.journeyStatLabel}>открытий</Text>
            </View>
          </View>
        </Animated.View>

        {/* Заключение */}
        <Animated.View entering={FadeIn.duration(600).delay(900)} style={styles.conclusionCard}>
          <Ionicons name="trophy-outline" size={32} color="#FFC857" style={styles.conclusionIcon} />
          <Text style={styles.conclusionTitle}>Наследие Вояджеров</Text>
          <Text style={styles.conclusionText}>
            Миссия Вояджеров стала одной из самых успешных в истории космических исследований. 
            Эти аппараты не только изменили наше понимание Солнечной системы, но и проложили путь 
            для будущих межзвёздных миссий. Сегодня, находясь в межзвёздном пространстве, 
            они продолжают передавать ценную научную информацию.
          </Text>
          <View style={styles.conclusionQuote}>
            <Ionicons name="quote-outline" size={20} color="#48C9FF" />
            <Text style={styles.quoteText}>
              Вояджеры расширили горизонты человеческих знаний и вдохновили поколения исследователей
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },
  scrollView: {
    flex: 1,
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
  },
  subtitle: {
    fontSize: 14,
    color: '#48C9FF',
    letterSpacing: 2,
    marginBottom: 5,
    fontWeight: '600',
    textAlign: 'center',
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
    padding: 15,
    marginTop: 10,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 10,
    color: '#A0A0C0',
    marginTop: 3,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  missionInfoCard: {
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    borderRadius: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  missionInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  missionInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#48C9FF',
    marginLeft: 10,
  },
  missionInfoText: {
    fontSize: 14,
    color: '#E0E0FF',
    lineHeight: 20,
  },
  planetsSelectorContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  planetsScroll: {
    marginLeft: -5,
  },
  planetsScrollContent: {
    paddingHorizontal: 5,
    paddingRight: 20,
  },
  planetButton: {
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 100,
    position: 'relative',
  },
  planetButtonSelected: {
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
  },
  planetButtonIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  planetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B0B0D0',
    textAlign: 'center',
  },
  planetButtonTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  planetBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  planetBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  planetInfoCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  planetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  planetColorIndicator: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },
  planetHeaderContent: {
    flex: 1,
  },
  planetName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  planetQuickStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },
  quickStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    marginBottom: 5,
  },
  quickStatText: {
    fontSize: 13,
    color: '#A0A0C0',
    marginLeft: 5,
  },
  planetOverview: {
    fontSize: 14,
    color: '#E0E0FF',
    lineHeight: 22,
    marginBottom: 20,
  },
  characteristicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  characteristicItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  characteristicLabel: {
    fontSize: 12,
    color: '#A0A0C0',
    marginLeft: 8,
    marginRight: 4,
  },
  characteristicValue: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  categoriesContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  categoriesScrollContent: {
    paddingHorizontal: 5,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryButtonSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#A0A0C0',
    marginLeft: 8,
  },
  discoveriesSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  discoveriesTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  discoveryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  discoveryCardExpanded: {
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  discoveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  discoveryBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  discoveryYearBadge: {
    backgroundColor: 'rgba(255, 200, 87, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  discoveryYear: {
    fontSize: 12,
    color: '#FFC857',
    fontWeight: 'bold',
  },
  voyagerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  voyagerBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  discoveryTitleContainer: {
    flex: 1,
    marginLeft: 10,
  },
  discoveryCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  discoveryCardSubtitle: {
    fontSize: 13,
    color: '#A0A0C0',
  },
  discoveryContent: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  discoveryDetailedDescription: {
    fontSize: 14,
    color: '#E0E0FF',
    lineHeight: 22,
    marginBottom: 15,
  },
  discoveryMeta: {
    gap: 15,
  },
  metaSection: {
    gap: 8,
  },
  metaTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  metaText: {
    fontSize: 14,
    color: '#B0B0D0',
    lineHeight: 20,
  },
  instrumentsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  instrumentBadge: {
    backgroundColor: 'rgba(157, 78, 221, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  instrumentText: {
    fontSize: 12,
    color: '#9D4EDD',
    fontWeight: '600',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  factsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  factsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  factCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 200, 87, 0.08)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 87, 0.15)',
  },
  factIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 200, 87, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  factTextContainer: {
    flex: 1,
  },
  factTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFC857',
    marginBottom: 6,
  },
  factDescription: {
    fontSize: 14,
    color: '#E0E0FF',
    lineHeight: 20,
  },
  journeyMapCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  journeyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  timeline: {
    marginTop: 10,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 25,
    position: 'relative',
  },
  timelineDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    zIndex: 2,
  },
  timelineContent: {
    flex: 1,
    paddingTop: 5,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelinePlanet: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  timelineDistance: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineDistanceText: {
    fontSize: 12,
    color: '#A0A0C0',
    marginLeft: 4,
  },
  timelineYear: {
    fontSize: 14,
    color: '#48C9FF',
    marginBottom: 4,
  },
  timelineDescription: {
    fontSize: 13,
    color: '#A0A0C0',
  },
  timelineConnector: {
    position: 'absolute',
    left: 20,
    top: 40,
    width: 2,
    height: 30,
    backgroundColor: 'rgba(72, 201, 255, 0.3)',
    zIndex: 1,
  },
  journeyStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
    marginTop: 20,
  },
  journeyStat: {
    alignItems: 'center',
    flex: 1,
  },
  journeyStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  journeyStatNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#48C9FF',
  },
  journeyStatLabel: {
    fontSize: 11,
    color: '#A0A0C0',
    marginTop: 4,
    textAlign: 'center',
  },
  conclusionCard: {
    backgroundColor: 'rgba(72, 201, 255, 0.08)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.15)',
  },
  conclusionIcon: {
    marginBottom: 15,
  },
  conclusionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#48C9FF',
    marginBottom: 12,
    textAlign: 'center',
  },
  conclusionText: {
    fontSize: 15,
    color: '#E0E0FF',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  conclusionQuote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  quoteText: {
    fontSize: 14,
    color: '#B0B0D0',
    fontStyle: 'italic',
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
});