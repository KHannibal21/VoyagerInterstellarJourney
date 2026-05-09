// app/(tabs)/technology.tsx
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const { width } = Dimensions.get('window');

export default function TechnologyScreen() {
  // Состояния для симуляции гравитационного манёвра
  const [gravityPlanet, setGravityPlanet] = useState<'jupiter' | 'saturn' | 'uranus' | 'neptune'>('jupiter');
  const [entryVelocity, setEntryVelocity] = useState(12.5);
  const [exitVelocity, setExitVelocity] = useState(0);
  
  // Состояния для калькулятора связи
  const [distance, setDistance] = useState(165);
  const [signalPower, setSignalPower] = useState(23);
  const [attenuation, setAttenuation] = useState(0);
  
  // Состояния для симуляции РИТЭГ
  const [years, setYears] = useState(48);
  const [remainingPower, setRemainingPower] = useState(0);
  
  // Анимации
  const rocketAnim = useRef(new Animated.Value(0)).current;
  const signalAnim = useRef(new Animated.Value(1)).current;
  const rtgAnim = useRef(new Animated.Value(1)).current;

  // Данные о планетах (исправлены орбитальные скорости)
  const planetsData = {
    jupiter: {
      name: 'Юпитер',
      color: '#FFA726',
      orbitalVelocity: 13.06, // км/с
      symbol: '♃',
      maxBoost: 26.12, // 2 × Vп
      actualBoost: 16.5,
    },
    saturn: {
      name: 'Сатурн',
      color: '#FFCA28',
      orbitalVelocity: 9.68,
      symbol: '♄',
      maxBoost: 19.36,
      actualBoost: 12.3,
    },
    uranus: {
      name: 'Уран',
      color: '#4FC3F7',
      orbitalVelocity: 6.80,
      symbol: '♅',
      maxBoost: 13.60,
      actualBoost: 8.6,
    },
    neptune: {
      name: 'Нептун',
      color: '#2196F3',
      orbitalVelocity: 5.43,
      symbol: '♆',
      maxBoost: 10.86,
      actualBoost: 6.9,
    },
  };

  // Рассчитать гравитационный манёвр с useCallback
  const calculateGravityAssist = useCallback(() => {
    const planet = planetsData[gravityPlanet];
    const theoreticalBoost = planet.maxBoost;
    const actualBoost = planet.actualBoost;
    
    // Более точная формула гравитационного манёвра
    // ΔV = 2 × Vп × sin(θ/2) × sqrt(1 + (V∞/Vп)² + 2×(V∞/Vп)×cosθ)
    // Упрощённая версия для демонстрации
    const boostMultiplier = 0.65; // Реальная эффективность ~65%
    const calculatedExitVelocity = entryVelocity + (theoreticalBoost * boostMultiplier);
    
    // Ограничиваем максимальную скорость
    const maxRealisticVelocity = entryVelocity + actualBoost * 1.1;
    const finalExitVelocity = Math.min(calculatedExitVelocity, maxRealisticVelocity);
    
    setExitVelocity(parseFloat(finalExitVelocity.toFixed(2)));
    
    // Запускаем анимацию ракеты
    Animated.sequence([
      Animated.timing(rocketAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.bezier(0.17, 0.67, 0.83, 0.67),
        useNativeDriver: true,
      }),
      Animated.delay(500),
      Animated.timing(rocketAnim, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [gravityPlanet, entryVelocity]);

  // Рассчитать ослабление сигнала с useCallback
  const calculateSignalAttenuation = useCallback(() => {
    // Закон обратных квадратов для мощности: P ∝ 1/r²
    // Потери в свободном пространстве: L = (4πr/λ)²
    // Упрощённо: затухание = (расстояние/базовое_расстояние)²
    
    const baseDistance = 10; // а.е. от Сатурна
    const calculatedAttenuation = Math.pow(distance / baseDistance, 2);
    
    // Добавляем атмосферные потери и потери в антеннах (~0.5 dB)
    const atmosphericLoss = 1.12; // ~12%
    const totalAttenuation = calculatedAttenuation * atmosphericLoss;
    
    setAttenuation(parseFloat(totalAttenuation.toFixed(2)));
    
    // Анимация затухания сигнала
    Animated.sequence([
      Animated.timing(signalAnim, {
        toValue: 0.3,
        duration: 800,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),
      Animated.delay(300),
      Animated.timing(signalAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [distance]);

  // Рассчитать мощность РИТЭГ с useCallback
  const calculateRTGPower = useCallback(() => {
    const initialPower = 470; // Вт
    const halfLife = 87.7; // лет для Плутония-238
    
    // Формула радиоактивного распада: P = P₀ × 2^(-t/T)
    // где t - время, T - период полураспада
    const calculatedPower = initialPower * Math.pow(2, -years / halfLife);
    
    // Минимальная рабочая мощность для систем Вояджера ~200 Вт
    const minWorkingPower = 200;
    const effectivePower = Math.max(calculatedPower, minWorkingPower);
    
    setRemainingPower(parseFloat(effectivePower.toFixed(1)));
    
    // Анимация снижения мощности
    Animated.timing(rtgAnim, {
      toValue: effectivePower / initialPower,
      duration: 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();

    Haptics.selectionAsync();
  }, [years]);

  // Рассчитать скорость передачи данных
  const calculateDataRate = useCallback((distance: number) => {
    // Более точная формула для скорости передачи:
    // R = (P_t × G_t × G_r × λ²) / ( (4πr)² × k × T × SNR)
    // Упрощённая модель: скорость ∝ 1/r²
    
    const baseDistance = 10; // а.е.
    const baseRate = 160; // бит/с у Сатурна
    const maxRate = 115200; // бит/с у Земли (не использовалось)
    const minRate = 40; // бит/с (минимальная для Вояджера)
    
    // Примерная скорость: baseRate × (baseDistance/distance)²
    const approximateRate = baseRate * Math.pow(baseDistance / distance, 2);
    
    // Ограничиваем разумными пределами
    return Math.max(minRate, Math.min(approximateRate, baseRate));
  }, []);

  // Инициализация расчётов при загрузке
  useEffect(() => {
    calculateGravityAssist();
    calculateSignalAttenuation();
    calculateRTGPower();
  }, []);

  const selectedPlanet = planetsData[gravityPlanet];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {/* Заголовок */}
          <LinearGradient
            colors={['#0A0E17', '#1A3B4C']}
            style={styles.header}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerContent}>
              <Text style={styles.subtitle}>ФИЗИЧЕСКИЕ СИМУЛЯЦИИ</Text>
              <Text style={styles.title}>Технологии</Text>
              <Text style={styles.tagline}>Интерактивные расчёты и моделирование</Text>
              
              {/* Быстрые действия */}
              <View style={styles.quickActions}>
                <TouchableOpacity 
                  style={styles.quickAction}
                  onPress={() => {
                    setGravityPlanet('jupiter');
                    setEntryVelocity(12.5);
                    setDistance(165);
                    setSignalPower(23);
                    setYears(48);
                    calculateGravityAssist();
                    calculateSignalAttenuation();
                    calculateRTGPower();
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="refresh" size={20} color="#48C9FF" />
                  <Text style={styles.quickActionText}>Сбросить все</Text>
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>

          {/* Секция 1: Гравитационный манёвр */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: 'rgba(255, 167, 38, 0.1)' }]}>
                <Ionicons name="planet-outline" size={28} color="#FFA726" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Гравитационная праща</Text>
                <Text style={styles.sectionSubtitle}>Использование планет для ускорения</Text>
              </View>
            </View>

            <Text style={styles.sectionDescription}>
              Вояджеры использовали гравитацию планет для увеличения скорости без затрат топлива.
              Максимальный теоретический прирост: ΔV = 2 × Vп, где Vп - орбитальная скорость планеты.
            </Text>

            {/* Выбор планеты */}
            <View style={styles.planetSelector}>
              <Text style={styles.selectorLabel}>Выберите планету:</Text>
              <View style={styles.planetButtons}>
                {Object.entries(planetsData).map(([key, planet]) => (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.planetButton,
                      gravityPlanet === key && styles.planetButtonSelected,
                      { borderColor: planet.color }
                    ]}
                    onPress={() => {
                      setGravityPlanet(key as any);
                      calculateGravityAssist();
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.planetSymbol}>{planet.symbol}</Text>
                    <Text style={[
                      styles.planetName,
                      gravityPlanet === key && { color: planet.color, fontWeight: 'bold' }
                    ]}>
                      {planet.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Настройки входа */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Скорость на входе (км/с):
              </Text>
              <View style={styles.sliderContainer}>
                <Slider
                  style={styles.slider}
                  minimumValue={5}
                  maximumValue={20}
                  step={0.1}
                  value={entryVelocity}
                  onValueChange={setEntryVelocity}
                  onSlidingComplete={calculateGravityAssist}
                  minimumTrackTintColor={selectedPlanet.color}
                  maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                  thumbTintColor={selectedPlanet.color}
                />
                <Text style={styles.sliderValue}>{entryVelocity.toFixed(1)} км/с</Text>
              </View>
            </View>

            {/* Визуализация манёвра */}
            <View style={styles.gravityVisualization}>
              <View style={styles.planetVisual}>
                <View style={[styles.planetCircle, { backgroundColor: selectedPlanet.color }]}>
                  <Text style={styles.planetVisualSymbol}>{selectedPlanet.symbol}</Text>
                </View>
                <Text style={styles.planetVisualName}>{selectedPlanet.name}</Text>
                <Text style={styles.planetVelocity}>
                  Vп = {selectedPlanet.orbitalVelocity} км/с
                </Text>
              </View>

              <Animated.View 
                style={[
                  styles.rocketAnimation,
                  {
                    transform: [{
                      translateX: rocketAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-50, 250]
                      })
                    }]
                  }
                ]}
              >
                <Ionicons name="rocket" size={32} color="#48C9FF" />
              </Animated.View>

              <View style={styles.trajectoryLine} />
              
              {/* Подписи скоростей */}
              <View style={styles.velocityLabels}>
                <Text style={[styles.velocityLabel, { left: 20 }]}>
                  Vвх = {entryVelocity.toFixed(1)} км/с
                </Text>
                <Text style={[styles.velocityLabel, { right: 20 }]}>
                  Vвых = {exitVelocity.toFixed(1)} км/с
                </Text>
              </View>
            </View>

            {/* Результаты */}
            <View style={styles.resultsGrid}>
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Теоретический максимум</Text>
                <Text style={styles.resultValue}>{selectedPlanet.maxBoost.toFixed(2)} км/с</Text>
                <Text style={styles.resultNote}>ΔVmax = 2 × Vп</Text>
              </View>
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Реальный прирост</Text>
                <Text style={styles.resultValue}>{selectedPlanet.actualBoost.toFixed(2)} км/с</Text>
                <Text style={styles.resultNote}>Исторические данные</Text>
              </View>
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Ваш расчёт</Text>
                <Text style={styles.resultValue}>
                  +{(exitVelocity - entryVelocity).toFixed(2)} км/с
                </Text>
                <Text style={styles.resultNote}>Выход: {exitVelocity.toFixed(2)} км/с</Text>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.calculateButton, { backgroundColor: selectedPlanet.color + '20' }]}
              onPress={calculateGravityAssist}
              activeOpacity={0.7}
            >
              <Ionicons name="calculator-outline" size={22} color={selectedPlanet.color} />
              <Text style={[styles.calculateButtonText, { color: selectedPlanet.color }]}>
                Пересчитать манёвр
              </Text>
            </TouchableOpacity>
          </View>

          {/* Секция 2: Связь с Землёй */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: 'rgba(72, 201, 255, 0.1)' }]}>
                <Ionicons name="wifi-outline" size={28} color="#48C9FF" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Связь на расстоянии</Text>
                <Text style={styles.sectionSubtitle}>Закон обратных квадратов</Text>
              </View>
            </View>

            <Text style={styles.sectionDescription}>
              Мощность радиосигнала падает пропорционально квадрату расстояния (P ∝ 1/r²).
              На расстоянии 165 а.е. сигнал Вояджера ослабевает в ~272 раза.
            </Text>

            {/* Настройки связи */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Расстояние от Земли (а.е.):
              </Text>
              <View style={styles.sliderContainer}>
                <Slider
                  style={styles.slider}
                  minimumValue={1}
                  maximumValue={200}
                  step={1}
                  value={distance}
                  onValueChange={setDistance}
                  onSlidingComplete={calculateSignalAttenuation}
                  minimumTrackTintColor="#48C9FF"
                  maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                  thumbTintColor="#48C9FF"
                />
                <Text style={styles.sliderValue}>{distance} а.е.</Text>
              </View>
              <View style={styles.distanceMarks}>
                <Text style={styles.distanceMark}>1 а.е. (Земля)</Text>
                <Text style={styles.distanceMark}>10 а.е. (Сатурн)</Text>
                <Text style={styles.distanceMark}>165 а.е. (сейчас)</Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Мощность передатчика (Вт):
              </Text>
              <TextInput
                style={styles.numberInput}
                value={signalPower.toString()}
                onChangeText={(text) => {
                  const num = parseFloat(text);
                  if (!isNaN(num) && num >= 0 && num <= 1000) {
                    setSignalPower(num);
                  }
                }}
                keyboardType="numeric"
                onSubmitEditing={calculateSignalAttenuation}
                maxLength={4}
                placeholder="23"
                placeholderTextColor="#666"
              />
            </View>

            {/* Визуализация сигнала */}
            <Animated.View 
              style={[
                styles.signalVisualization,
                { opacity: signalAnim }
              ]}
            >
              <View style={styles.signalSource}>
                <Ionicons name="radio" size={40} color="#48C9FF" />
                <Text style={styles.signalSourceText}>Вояджер</Text>
                <Text style={styles.signalPower}>{signalPower} Вт</Text>
              </View>

              <View style={styles.signalWaves}>
                {[1, 2, 3].map((wave) => (
                  <Animated.View
                    key={wave}
                    style={[
                      styles.signalWave,
                      {
                        width: 50 + wave * 50,
                        height: 50 + wave * 50,
                        borderColor: `rgba(72, 201, 255, ${0.3 / wave})`,
                      }
                    ]}
                  />
                ))}
              </View>

              <View style={styles.signalReceiver}>
                <Ionicons name="satellite" size={40} color="#9D4EDD" />
                <Text style={styles.signalReceiverText}>Земля</Text>
                <Text style={styles.signalPower}>
                  {(signalPower / attenuation).toFixed(6)} Вт
                </Text>
              </View>
            </Animated.View>

            {/* Результаты */}
            <View style={styles.resultsCard}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Ослабление сигнала:</Text>
                <Text style={styles.resultValue}>
                  в <Text style={styles.highlight}>{attenuation.toLocaleString()}</Text> раз
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Мощность на Земле:</Text>
                <Text style={styles.resultValue}>
                  {(signalPower / attenuation).toFixed(6)} Вт
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Скорость передачи:</Text>
                <Text style={styles.resultValue}>
                  {calculateDataRate(distance).toFixed(0)} бит/с
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Время задержки:</Text>
                <Text style={styles.resultValue}>
                  {(distance * 499).toFixed(0)} секунд
                </Text>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.calculateButton}
              onPress={calculateSignalAttenuation}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh-outline" size={22} color="#48C9FF" />
              <Text style={styles.calculateButtonText}>
                Пересчитать связь
              </Text>
            </TouchableOpacity>
          </View>

          {/* Секция 3: РИТЭГ */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: 'rgba(255, 87, 87, 0.1)' }]}>
                <Ionicons name="alert-circle-outline" size={28} color="#FF5757" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Энергия РИТЭГ</Text>
                <Text style={styles.sectionSubtitle}>Распад Плутония-238</Text>
              </View>
            </View>

            <Text style={styles.sectionDescription}>
              Радиоизотопный термоэлектрический генератор использует тепло от распада Плутония-238.
              Период полураспада: 87.7 лет. Формула: P = P₀ × 2^(-t/T), где t - время, T - период полураспада.
            </Text>

            {/* Настройки времени */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Прошло лет с запуска:
              </Text>
              <View style={styles.sliderContainer}>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={150}
                  step={1}
                  value={years}
                  onValueChange={setYears}
                  onSlidingComplete={calculateRTGPower}
                  minimumTrackTintColor="#FF5757"
                  maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                  thumbTintColor="#FF5757"
                />
                <Text style={styles.sliderValue}>{years} лет</Text>
              </View>
              <View style={styles.distanceMarks}>
                <Text style={styles.distanceMark}>0 (1977)</Text>
                <Text style={styles.distanceMark}>48 (2025)</Text>
                <Text style={styles.distanceMark}>150 (2127)</Text>
              </View>
            </View>

            {/* Визуализация мощности */}
            <Animated.View style={styles.rtgVisualization}>
              <View style={styles.rtgContainer}>
                <View style={styles.rtgUnit}>
                  <Ionicons name="cube" size={50} color="#FF5757" />
                  <Text style={styles.rtgLabel}>РИТЭГ</Text>
                </View>
                
                <Animated.View 
                  style={[
                    styles.powerMeter,
                    {
                      transform: [{
                        scaleY: rtgAnim
                      }]
                    }
                  ]}
                >
                  <View style={styles.powerMeterFill} />
                  <View style={styles.powerMeterScale}>
                    {[0, 25, 50, 75, 100].map((mark) => (
                      <View key={mark} style={styles.powerMark}>
                        <Text style={styles.powerMarkText}>{mark}%</Text>
                      </View>
                    ))}
                  </View>
                </Animated.View>
              </View>
            </Animated.View>

            {/* Результаты */}
            <View style={styles.resultsCard}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Начальная мощность:</Text>
                <Text style={styles.resultValue}>470 Вт</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Текущая мощность:</Text>
                <Text style={styles.resultValue}>
                  <Text style={styles.highlight}>{remainingPower} Вт</Text>
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Осталось:</Text>
                <Text style={styles.resultValue}>
                  {((remainingPower / 470) * 100).toFixed(1)}%
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Расчётная формула:</Text>
                <Text style={styles.resultValue}>
                  P = 470 × 2^(-{years}/87.7)
                </Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>До конца работы:</Text>
                <Text style={styles.resultValue}>
                  {Math.max(0, (87.7 - years)).toFixed(0)} лет
                </Text>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.calculateButton, { backgroundColor: 'rgba(255, 87, 87, 0.1)' }]}
              onPress={calculateRTGPower}
              activeOpacity={0.7}
            >
              <Ionicons name="calculator-outline" size={22} color="#FF5757" />
              <Text style={[styles.calculateButtonText, { color: '#FF5757' }]}>
                Пересчитать мощность
              </Text>
            </TouchableOpacity>
          </View>

          {/* Информационная панель */}
          <View style={styles.infoPanel}>
            <Ionicons name="information-circle-outline" size={32} color="#FFC857" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Как работают расчёты?</Text>
              <Text style={styles.infoText}>
                Все симуляции основаны на реальных физических законах:
                {"\n"}• Гравитационный манёвр: ΔV = 2 × Vп × sin(θ/2) × √(1 + (V∞/Vп)² + 2×(V∞/Vп)×cosθ)
                {"\n"}• Связь: P ∝ 1/r² (закон обратных квадратов)
                {"\n"}• РИТЭГ: P = P₀ × 2^(-t/T) (радиоактивный распад)
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: 25,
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
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 16,
    color: '#A0A0C0',
    marginBottom: 20,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  quickActionText: {
    color: '#48C9FF',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#A0A0C0',
    marginTop: 2,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#B0B0D0',
    lineHeight: 20,
    marginBottom: 20,
  },
  planetSelector: {
    marginBottom: 20,
  },
  selectorLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 10,
    fontWeight: '600',
  },
  planetButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  planetButton: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 10,
  },
  planetButtonSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  planetSymbol: {
    fontSize: 24,
    marginRight: 10,
  },
  planetName: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 10,
    fontWeight: '600',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  slider: {
    flex: 1,
    height: 40,
    marginRight: 10,
  },
  sliderValue: {
    fontSize: 16,
    color: '#48C9FF',
    fontWeight: 'bold',
    minWidth: 70,
  },
  distanceMarks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  distanceMark: {
    fontSize: 11,
    color: '#A0A0C0',
  },
  numberInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  gravityVisualization: {
    height: 200,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 15,
    marginBottom: 20,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  planetVisual: {
    position: 'absolute',
    right: 20,
    top: '50%',
    transform: [{ translateY: -40 }],
    alignItems: 'center',
  },
  planetCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planetVisualSymbol: {
    fontSize: 36,
    color: '#FFFFFF',
  },
  planetVisualName: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 5,
    fontWeight: '600',
  },
  planetVelocity: {
    color: '#FFC857',
    fontSize: 12,
    marginTop: 2,
  },
  rocketAnimation: {
    position: 'absolute',
    left: 0,
    top: '50%',
    transform: [{ translateY: -16 }],
  },
  trajectoryLine: {
    position: 'absolute',
    left: 0,
    right: 100,
    top: '50%',
    height: 2,
    backgroundColor: 'rgba(72, 201, 255, 0.3)',
    transform: [{ translateY: -1 }],
  },
  velocityLabels: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  velocityLabel: {
    fontSize: 12,
    color: '#FFC857',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  resultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  resultCard: {
    width: '31%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  resultLabel: {
    fontSize: 11,
    color: '#A0A0C0',
    textAlign: 'center',
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 5,
  },
  resultNote: {
    fontSize: 10,
    color: '#FFC857',
    textAlign: 'center',
  },
  calculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  calculateButtonText: {
    color: '#48C9FF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  signalVisualization: {
    height: 200,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 15,
    marginBottom: 20,
    padding: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
  },
  signalSource: {
    alignItems: 'center',
    zIndex: 2,
  },
  signalSourceText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 5,
    fontWeight: '600',
  },
  signalReceiver: {
    alignItems: 'center',
    zIndex: 2,
  },
  signalReceiverText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 5,
    fontWeight: '600',
  },
  signalPower: {
    color: '#FFC857',
    fontSize: 12,
    marginTop: 2,
  },
  signalWaves: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  signalWave: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 1000,
  },
  resultsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  highlight: {
    color: '#FFC857',
    fontWeight: 'bold',
  },
  rtgVisualization: {
    height: 200,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 15,
    marginBottom: 20,
    padding: 20,
    overflow: 'hidden',
  },
  rtgContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: '100%',
  },
  rtgUnit: {
    alignItems: 'center',
  },
  rtgLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 10,
    fontWeight: '600',
  },
  powerMeter: {
    width: 40,
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  powerMeterFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FF5757',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  powerMeterScale: {
    position: 'absolute',
    left: 45,
    top: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  powerMark: {
    height: 20,
    justifyContent: 'center',
  },
  powerMarkText: {
    color: '#A0A0C0',
    fontSize: 11,
  },
  infoPanel: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 200, 87, 0.08)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 87, 0.15)',
    alignItems: 'flex-start',
  },
  infoContent: {
    flex: 1,
    marginLeft: 15,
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
  },
});