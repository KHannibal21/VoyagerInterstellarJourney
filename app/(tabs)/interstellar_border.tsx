// app/(tabs)/interstellar_border.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

const { width } = Dimensions.get('window');

export default function InterstellarBorderScreen() {
  // Анимации
  const [voyager1Position, setVoyager1Position] = useState(0);
  const [voyager2Position, setVoyager2Position] = useState(0);
  const solarWindAnim = useRef(new Animated.Value(0)).current;

  // Состояния для интерактивных элементов
  const [selectedLayer, setSelectedLayer] = useState('heliopause');
  const [activeDataPoint, setActiveDataPoint] = useState<number | null>(1);

  // Данные о слоях гелиосферы
  const layers = useMemo(() => [
    {
      id: 'solarSystem',
      name: 'Солн. система',
      distance: '0-100 а.е.',
      description: 'Область под влиянием солнечного ветра',
      color: '#FFC857',
      voyager1: false,
      voyager2: false,
    },
    {
      id: 'heliosheath',
      name: 'Гелиосфера',
      distance: '100-120 а.е.',
      description: 'Граница, где солнечный ветер замедляется',
      color: '#FFA726',
      voyager1: true,
      voyager2: true,
    },
    {
      id: 'heliopause',
      name: 'Гелиопауза',
      distance: '120-122 а.е.',
      description: 'Граница между солнечным и межзвёздным ветром',
      color: '#48C9FF',
      voyager1: true,
      voyager2: false,
    },
    {
      id: 'interstellar',
      name: 'Межзвёздное',
      distance: '122+ а.е.',
      description: 'Область за пределами влияния Солнца',
      color: '#9D4EDD',
      voyager1: true,
      voyager2: true,
    },
  ], []);

  // Данные измерений Вояджера-1 (исправлены иконки)
  const voyager1Data = useMemo(() => [
    { year: 2012, distance: 121, event: 'Пересечение гелиопаузы', reading: 'Солнечный ветер упал до 0', icon: 'flash' },
    { year: 2013, distance: 126, event: 'Увеличение космических лучей', reading: '400% рост космических лучей', icon: 'warning' },
    { year: 2018, distance: 145, event: 'Данные о плазме', reading: 'Плазма в 40 раз плотнее', icon: 'water' },
    { year: 2022, distance: 159, event: 'Магнитное поле', reading: 'Изменение направления поля', icon: 'magnet' },
    { year: 2025, distance: 163, event: 'Текущее положение', reading: '23.4 млрд км от Земли', icon: 'navigate' },
  ], []);

  // Данные измерений Вояджера-2 (исправлены иконки)
  const voyager2Data = useMemo(() => [
    { year: 2018, distance: 119, event: 'Подход к гелиопаузе', reading: 'Солнечный ветер замедлился', icon: 'speedometer' },
    { year: 2019, distance: 122, event: 'Граница гелиосферы', reading: 'Температура плазмы упала', icon: 'thermometer' },
    { year: 2020, distance: 125, event: 'Космические лучи', reading: 'Рост на 380%', icon: 'warning' },
    { year: 2023, distance: 135, event: 'Магнитные данные', reading: 'Изменение полярности', icon: 'compass' },
    { year: 2025, distance: 136, event: 'Текущее положение', reading: '19.5 млрд км от Земли', icon: 'navigate' },
  ], []);

  // Ключевые открытия (исправлены иконки)
  const discoveries = useMemo(() => [
    {
      id: 1,
      title: 'Неожиданная граница',
      description: 'Гелиопауза оказалась в 3 раза дальше, чем предполагали учёные',
      icon: 'alert-circle',
    },
    {
      id: 2,
      title: 'Магнитные пузыри',
      description: 'Обнаружена пенистая структура магнитного поля на границе',
      icon: 'radio',
    },
    {
      id: 3,
      title: 'Плотность плазмы',
      description: 'Плазма в межзвёздном пространстве оказалась плотнее в 40 раз',
      icon: 'water',
    },
    {
      id: 4,
      title: 'Космические лучи',
      description: 'Резкий рост космических лучей при пересечении границы',
      icon: 'warning',
    },
  ], []);

  // Фиксированные координаты звезд для оптимизации
  const starsCoordinates = useMemo(() => 
    [...Array(8)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      opacity: Math.random() * 0.3 + 0.3,
      size: Math.random() * 1.5 + 1,
    }))
  , []);

  // Запускаем анимации (убрали pulseAnim)
  useEffect(() => {
    // Анимация солнечного ветра (оставили, но можно убрать если лагает)
    Animated.loop(
      Animated.timing(solarWindAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Имитация движения Вояджеров (увеличили интервал для оптимизации)
    const interval = setInterval(() => {
      setVoyager1Position(prev => (prev + 0.3) % 100);
      setVoyager2Position(prev => (prev + 0.2) % 100);
    }, 200);

    return () => clearInterval(interval);
  }, []);

  const selectedLayerData = layers.find(l => l.id === selectedLayer) || layers[0];

  // Создаем SVG диаграмму гелиосферы (без анимации границы)
  const SolarSystemDiagram = () => {
    const diagramWidth = width - 80;
    const diagramHeight = 220;

    return (
      <View style={styles.diagramContainer}>
        <Svg width={diagramWidth} height={diagramHeight}>
          {/* Солнце */}
          <Circle cx={diagramWidth * 0.1} cy={diagramHeight / 2} r={18} fill="#FFC857" />
          <SvgText 
            x={diagramWidth * 0.1} 
            y={diagramHeight / 2 - 25} 
            fill="#FFFFFF" 
            fontSize="9" 
            textAnchor="middle"
          >
            Солнце
          </SvgText>

          {/* Орбитальные планеты */}
          {[
            { name: 'Юпитер', distance: 0.25, size: 3.5 },
            { name: 'Сатурн', distance: 0.35, size: 2.5 },
            { name: 'Уран', distance: 0.45, size: 2 },
            { name: 'Нептун', distance: 0.55, size: 2 },
          ].map((planet, index) => (
            <G key={planet.name}>
              <Circle 
                cx={diagramWidth * planet.distance} 
                cy={diagramHeight / 2} 
                r={planet.size} 
                fill="#48C9FF" 
              />
              <SvgText 
                x={diagramWidth * planet.distance} 
                y={diagramHeight / 2 + 15} 
                fill="#A0A0C0" 
                fontSize="7" 
                textAnchor="middle"
              >
                {planet.name}
              </SvgText>
            </G>
          ))}

          {/* Слои гелиосферы */}
          {layers.map((layer, index) => {
            const startX = index === 0 ? diagramWidth * 0.1 : diagramWidth * (0.1 + 0.15 * index);
            const endX = diagramWidth * (0.1 + 0.15 * (index + 1));
            const isSelected = selectedLayer === layer.id;

            return (
              <G key={layer.id}>
                {/* Граница слоя */}
                <Line
                  x1={endX}
                  y1={diagramHeight * 0.3}
                  x2={endX}
                  y2={diagramHeight * 0.7}
                  stroke={layer.color}
                  strokeWidth={isSelected ? 3 : 1}
                  strokeDasharray={isSelected ? undefined : "5,5"}
                />
                
                {/* Подпись слоя - уменьшен шрифт и изменено позиционирование */}
                <SvgText
                  x={(startX + endX) / 2}
                  y={diagramHeight * 0.23}
                  fill={isSelected ? layer.color : "#A0A0C0"}
                  fontSize="8"
                  textAnchor="middle"
                  fontWeight={isSelected ? "bold" : "normal"}
                >
                  {layer.name}
                </SvgText>
                
                {/* Расстояние под названием */}
                <SvgText
                  x={(startX + endX) / 2}
                  y={diagramHeight * 0.78}
                  fill="#A0A0C0"
                  fontSize="7"
                  textAnchor="middle"
                >
                  {layer.distance}
                </SvgText>
                
                {/* Область слоя */}
                <Path
                  d={`M ${startX} ${diagramHeight * 0.4} L ${endX} ${diagramHeight * 0.4} L ${endX} ${diagramHeight * 0.6} L ${startX} ${diagramHeight * 0.6} Z`}
                  fill={`${layer.color}20`}
                  stroke={layer.color}
                  strokeWidth={isSelected ? 2 : 0.5}
                />
              </G>
            );
          })}

          {/* Вояджер-1 */}
          <G>
            <Circle
              cx={diagramWidth * 0.85}
              cy={diagramHeight / 2 - 10}
              r={5}
              fill="#48C9FF"
            />
            <SvgText
              x={diagramWidth * 0.85}
              y={diagramHeight / 2 - 18}
              fill="#48C9FF"
              fontSize="7"
              textAnchor="middle"
            >
              V1
            </SvgText>
          </G>

          {/* Вояджер-2 */}
          <G>
            <Circle
              cx={diagramWidth * 0.75}
              cy={diagramHeight / 2 + 10}
              r={5}
              fill="#9D4EDD"
            />
            <SvgText
              x={diagramWidth * 0.75}
              y={diagramHeight / 2 + 18}
              fill="#9D4EDD"
              fontSize="7"
              textAnchor="middle"
            >
              V2
            </SvgText>
          </G>
        </Svg>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        removeClippedSubviews={true}
      >
        {/* Заголовок */}
        <LinearGradient
          colors={['#0A0E17', '#1A2D4C']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <Text style={styles.subtitle}>МЕЖЗВЁЗДНАЯ ГРАНИЦА</Text>
            <Text style={styles.title}>За пределами Солнца</Text>
            <Text style={styles.tagline}>Первый рукотворный объект в межзвёздном пространстве</Text>
            
            {/* Статистика */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Ionicons name="rocket-outline" size={20} color="#48C9FF" />
                <Text style={styles.statNumber}>2012</Text>
                <Text style={styles.statLabel}>Вояджер-1 покинул гелиосферу</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Ionicons name="navigate-outline" size={20} color="#48C9FF" />
                <Text style={styles.statNumber}>163</Text>
                <Text style={styles.statLabel}>а.е. от Солнца</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Ionicons name="speedometer-outline" size={20} color="#48C9FF" />
                <Text style={styles.statNumber}>17</Text>
                <Text style={styles.statLabel}>км/с скорость</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Интерактивная диаграмма */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: 'rgba(72, 201, 255, 0.1)' }]}>
              <Ionicons name="layers-outline" size={24} color="#48C9FF" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Границы гелиосферы</Text>
              <Text style={styles.sectionSubtitle}>Слои космического пространства</Text>
            </View>
          </View>

          <Text style={styles.sectionDescription}>
            Гелиосфера — это защитный пузырь, созданный солнечным ветром. 
            В 2012 году Вояджер-1 стал первым аппаратом, покинувшим эту зону.
          </Text>

          {/* Слои гелиосферы */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.layersScroll}
            contentContainerStyle={styles.layersContent}
            decelerationRate="fast"
          >
            {layers.map((layer) => (
              <TouchableOpacity
                key={layer.id}
                style={[
                  styles.layerButton,
                  selectedLayer === layer.id && styles.layerButtonSelected,
                  { borderColor: layer.color }
                ]}
                onPress={() => setSelectedLayer(layer.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.layerColor, { backgroundColor: layer.color }]} />
                <View style={styles.layerContent}>
                  <Text style={[
                    styles.layerName,
                    selectedLayer === layer.id && { color: layer.color }
                  ]}>
                    {layer.name}
                  </Text>
                  <Text style={styles.layerDistance}>{layer.distance}</Text>
                  <View style={styles.voyagerStatus}>
                    {layer.voyager1 && (
                      <View style={styles.voyagerBadge}>
                        <Text style={[styles.voyagerBadgeText, { color: '#48C9FF' }]}>V1</Text>
                      </View>
                    )}
                    {layer.voyager2 && (
                      <View style={styles.voyagerBadge}>
                        <Text style={[styles.voyagerBadgeText, { color: '#9D4EDD' }]}>V2</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* SVG диаграмма */}
          <View style={styles.diagramWrapper}>
            <SolarSystemDiagram />
          </View>

          {/* Описание выбранного слоя */}
          <View 
            style={[
              styles.layerInfo,
              { borderColor: selectedLayerData.color }
            ]}
          >
            <Text style={[styles.layerInfoTitle, { color: selectedLayerData.color }]}>
              {selectedLayerData.name}
            </Text>
            <Text style={styles.layerInfoDescription}>
              {selectedLayerData.description}
            </Text>
            <View style={styles.layerInfoStats}>
              <View style={styles.layerStat}>
                <Ionicons name="navigate-outline" size={14} color="#A0A0C0" />
                <Text style={styles.layerStatText}>{selectedLayerData.distance}</Text>
              </View>
              <View style={styles.layerStat}>
                <Ionicons name="time-outline" size={14} color="#A0A0C0" />
                <Text style={styles.layerStatText}>
                  {selectedLayerData.id === 'interstellar' ? 'Бесконечно' : '5-20 лет полёта'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Данные с Вояджеров */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📡 Научные данные</Text>
          <Text style={styles.sectionDescription}>
            Измерения, полученные при пересечении границы Солнечной системы
          </Text>

          <View style={styles.dataTabs}>
            <TouchableOpacity
              style={[styles.dataTab, activeDataPoint === 1 && styles.dataTabActive]}
              onPress={() => setActiveDataPoint(1)}
              activeOpacity={0.7}
            >
              <Text style={styles.dataTabText}>Вояджер-1</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.dataTab, activeDataPoint === 2 && styles.dataTabActive]}
              onPress={() => setActiveDataPoint(2)}
              activeOpacity={0.7}
            >
              <Text style={styles.dataTabText}>Вояджер-2</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.dataScroll}
            contentContainerStyle={styles.dataContent}
            decelerationRate="fast"
          >
            {(activeDataPoint === 1 ? voyager1Data : voyager2Data).map((data, index) => (
              <View key={index} style={styles.dataPoint}>
                <View style={styles.dataPointHeader}>
                  <View style={styles.dataYear}>
                    <Ionicons name="calendar-outline" size={12} color="#48C9FF" />
                    <Text style={styles.dataYearText}>{data.year}</Text>
                  </View>
                  <View style={styles.dataDistance}>
                    <Text style={styles.dataDistanceText}>{data.distance} а.е.</Text>
                  </View>
                </View>
                <View style={styles.dataContentCard}>
                  <View style={styles.dataIcon}>
                    <Ionicons name={data.icon as any} size={20} color="#9D4EDD" />
                  </View>
                  <Text style={styles.dataEvent}>{data.event}</Text>
                  <Text style={styles.dataReading}>{data.reading}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Ключевые открытия */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: 'rgba(255, 200, 87, 0.1)' }]}>
              <Ionicons name="bulb-outline" size={24} color="#FFC857" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Неожиданные открытия</Text>
              <Text style={styles.sectionSubtitle}>Что удивило учёных</Text>
            </View>
          </View>

          <View style={styles.discoveriesGrid}>
            {discoveries.map((discovery) => (
              <View key={discovery.id} style={styles.discoveryCard}>
                <View style={styles.discoveryIcon}>
                  <Ionicons name={discovery.icon as any} size={20} color="#FFC857" />
                </View>
                <Text style={styles.discoveryTitle}>{discovery.title}</Text>
                <Text style={styles.discoveryDescription}>{discovery.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Анимация выхода */}
        <View style={styles.animationCard}>
          <Text style={styles.animationTitle}>🚀 Путь к звёздам</Text>
          <View style={styles.animationContainer}>
            <View style={styles.sunContainer}>
              <View style={styles.sun} />
              <Text style={styles.sunLabel}>Солнце</Text>
            </View>

            {/* Траектория */}
            <View style={styles.trajectory}>
              <View style={styles.trajectoryLine} />
              
              {/* Вояджер-1 */}
              <View 
                style={[
                  styles.voyagerMarker,
                  { 
                    left: `${voyager1Position}%`,
                    borderColor: '#48C9FF',
                  }
                ]}
              >
                <View style={[styles.voyagerDot, { backgroundColor: '#48C9FF' }]} />
                <Text style={[styles.voyagerLabel, { color: '#48C9FF' }]}>V1</Text>
              </View>

              {/* Вояджер-2 */}
              <View 
                style={[
                  styles.voyagerMarker,
                  { 
                    left: `${voyager2Position}%`,
                    borderColor: '#9D4EDD',
                  }
                ]}
              >
                <View style={[styles.voyagerDot, { backgroundColor: '#9D4EDD' }]} />
                <Text style={[styles.voyagerLabel, { color: '#9D4EDD' }]}>V2</Text>
              </View>

              {/* Граница гелиопаузы (статичная) */}
              <View style={styles.boundaryMarker}>
                <View style={styles.boundaryLine} />
                <Text style={styles.boundaryLabel}>Гелиопауза</Text>
              </View>
            </View>

            <View style={styles.starsContainer}>
              <Text style={styles.starsLabel}>Межзвёздное пространство</Text>
              <View style={styles.stars}>
                {starsCoordinates.map((star, i) => (
                  <View 
                    key={i}
                    style={[
                      styles.star,
                      { 
                        left: star.left,
                        top: star.top,
                        opacity: star.opacity,
                        width: star.size,
                        height: star.size,
                        borderRadius: star.size / 2,
                      }
                    ]}
                  />
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Информационный блок */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons name="infinite-outline" size={28} color="#9D4EDD" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Что дальше?</Text>
            <Text style={styles.infoText}>
              Вояджеры продолжат передавать данные до 2030-х годов, пока хватит энергии РИТЭГ.
              Затем они станут безмолвными посланниками, несущими Золотую пластинку к другим звёздам.
              Через 40 000 лет Вояджер-1 пройдёт в 1.6 световых годах от звезды Глизе 445.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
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
    paddingTop: 40,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 15,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 13,
    color: '#48C9FF',
    letterSpacing: 2,
    marginBottom: 5,
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#A0A0C0',
    marginBottom: 20,
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 15,
    marginTop: 5,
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
  card: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#A0A0C0',
  },
  sectionDescription: {
    fontSize: 13,
    color: '#B0B0D0',
    lineHeight: 19,
    marginBottom: 16,
  },
  layersScroll: {
    marginLeft: -8,
    marginBottom: 16,
  },
  layersContent: {
    paddingHorizontal: 8,
  },
  layerButton: {
    width: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 14,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  layerButtonSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  layerColor: {
    width: 36,
    height: 3,
    borderRadius: 1.5,
    marginBottom: 10,
  },
  layerContent: {
    flex: 1,
  },
  layerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  layerDistance: {
    fontSize: 11,
    color: '#A0A0C0',
    marginBottom: 8,
  },
  voyagerStatus: {
    flexDirection: 'row',
  },
  voyagerBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginRight: 5,
  },
  voyagerBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  diagramContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  diagramWrapper: {
    alignItems: 'center',
  },
  layerInfo: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 2,
  },
  layerInfoTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  layerInfoDescription: {
    fontSize: 13,
    color: '#E0E0FF',
    lineHeight: 19,
    marginBottom: 12,
  },
  layerInfoStats: {
    flexDirection: 'row',
  },
  layerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  layerStatText: {
    fontSize: 11,
    color: '#A0A0C0',
    marginLeft: 5,
  },
  dataTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
  },
  dataTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 7,
  },
  dataTabActive: {
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
  },
  dataTabText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  dataScroll: {
    marginLeft: -8,
  },
  dataContent: {
    paddingHorizontal: 8,
  },
  dataPoint: {
    width: 170,
    marginRight: 12,
  },
  dataPointHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  dataYear: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dataYearText: {
    fontSize: 11,
    color: '#48C9FF',
    marginLeft: 3,
    fontWeight: '600',
  },
  dataDistance: {
    backgroundColor: 'rgba(157, 78, 221, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  dataDistanceText: {
    fontSize: 10,
    color: '#9D4EDD',
    fontWeight: '600',
  },
  dataContentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  dataIcon: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(157, 78, 221, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  dataEvent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  dataReading: {
    fontSize: 11,
    color: '#B0B0D0',
    textAlign: 'center',
    lineHeight: 15,
  },
  discoveriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  discoveryCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 87, 0.1)',
  },
  discoveryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 200, 87, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  discoveryTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFC857',
    marginBottom: 6,
  },
  discoveryDescription: {
    fontSize: 11,
    color: '#B0B0D0',
    lineHeight: 15,
  },
  animationCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  animationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  animationContainer: {
    height: 180,
    position: 'relative',
  },
  sunContainer: {
    position: 'absolute',
    left: 8,
    top: '50%',
    transform: [{ translateY: -12 }],
    alignItems: 'center',
  },
  sun: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFC857',
  },
  sunLabel: {
    fontSize: 9,
    color: '#FFC857',
    marginTop: 4,
  },
  trajectory: {
    position: 'absolute',
    left: 45,
    right: 8,
    top: '50%',
    height: 2,
    transform: [{ translateY: -1 }],
  },
  trajectoryLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(72, 201, 255, 0.3)',
  },
  voyagerMarker: {
    position: 'absolute',
    top: -14,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 14, 23, 0.7)',
  },
  voyagerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  voyagerLabel: {
    position: 'absolute',
    top: -18,
    fontSize: 9,
    fontWeight: 'bold',
  },
  boundaryMarker: {
    position: 'absolute',
    left: '75%',
    top: -22,
    alignItems: 'center',
  },
  boundaryLine: {
    width: 2,
    height: 45,
    backgroundColor: '#48C9FF',
  },
  boundaryLabel: {
    fontSize: 9,
    color: '#48C9FF',
    marginTop: 4,
    fontWeight: '600',
  },
  starsContainer: {
    position: 'absolute',
    left: '75%',
    right: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  starsLabel: {
    position: 'absolute',
    top: 8,
    left: 8,
    fontSize: 9,
    color: '#9D4EDD',
  },
  stars: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(157, 78, 221, 0.08)',
    borderRadius: 18,
    marginHorizontal: 16,
    marginBottom: 25,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(157, 78, 221, 0.15)',
    alignItems: 'flex-start',
  },
  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: 'rgba(157, 78, 221, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#9D4EDD',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#E0E0FF',
    lineHeight: 19,
  },
});