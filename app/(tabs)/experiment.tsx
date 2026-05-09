// app/(tabs)/experiment.tsx
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, Line, Polygon, Rect } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// Типы данных
interface SpacecraftDesign {
  name: string;
  mass: number; // кг
  power: number; // Вт
  antennaSize: number; // метры
  fuelType: 'chemical' | 'ion' | 'nuclear' | 'solar';
  instruments: string[];
}

interface MissionResult {
  distance: number; // а.е.
  speed: number; // км/с
  missionDuration: number; // лет
  discoveries: number;
  success: boolean;
  message: string;
}

export default function ExperimentScreen() {
  // Состояния для дизайна аппарата
  const [spacecraftDesign, setSpacecraftDesign] = useState<SpacecraftDesign>({
    name: 'Мой Вояджер',
    mass: 825, // как у Вояджера
    power: 470,
    antennaSize: 3.7,
    fuelType: 'nuclear',
    instruments: ['Камера', 'Магнетометр', 'Детектор частиц'],
  });

  // Состояния для миссии
  const [missionRunning, setMissionRunning] = useState(false);
  const [missionResult, setMissionResult] = useState<MissionResult | null>(null);
  const [missionProgress, setMissionProgress] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  // Анимации
  const launchAnim = useRef(new Animated.Value(0)).current;
  const spacecraftAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [showDesignModal, setShowDesignModal] = useState(false);

  // Инструменты для выбора (исправлены иконки)
  const availableInstruments = [
    { id: 'camera', name: 'Камера', icon: 'camera', description: 'Фотографирование планет' },
    { id: 'magnetometer', name: 'Магнетометр', icon: 'magnet', description: 'Измерение магнитных полей' },
    { id: 'particle', name: 'Детектор частиц', icon: 'warning', description: 'Регистрация космических лучей' },
    { id: 'spectrometer', name: 'Спектрометр', icon: 'color-filter', description: 'Анализ атмосферы' },
    { id: 'plasma', name: 'Детектор плазмы', icon: 'water', description: 'Исследование солнечного ветра' },
    { id: 'radar', name: 'Радар', icon: 'wifi', description: 'Сканирование поверхности' },
    { id: 'temperature', name: 'Термометр', icon: 'thermometer', description: 'Измерение температур' },
    { id: 'gravimeter', name: 'Гравиметр', icon: 'earth', description: 'Изучение гравитации' },
  ];

  // Планеты для изучения
  const planets = [
    { id: 'jupiter', name: 'Юпитер', distance: 5.2, color: '#FFA726' },
    { id: 'saturn', name: 'Сатурн', distance: 9.5, color: '#FFCA28' },
    { id: 'uranus', name: 'Уран', distance: 19.2, color: '#4FC3F7' },
    { id: 'neptune', name: 'Нептун', distance: 30.1, color: '#2196F3' },
    { id: 'kuiper', name: 'Пояс Койпера', distance: 50, color: '#9C27B0' },
    { id: 'interstellar', name: 'Межзвёздное пространство', distance: 120, color: '#9D4EDD' },
  ];

  // Запустить анимацию пульсации
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Обновить дизайн аппарата
  const updateDesign = (key: keyof SpacecraftDesign, value: any) => {
    setSpacecraftDesign(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // Добавить/удалить инструмент
  const toggleInstrument = (instrumentName: string) => {
    const newInstruments = spacecraftDesign.instruments.includes(instrumentName)
      ? spacecraftDesign.instruments.filter(i => i !== instrumentName)
      : [...spacecraftDesign.instruments, instrumentName];

    // Ограничиваем количество инструментов
    if (newInstruments.length > 5) {
      Alert.alert('Внимание', 'Максимум 5 научных инструментов!');
      return;
    }

    updateDesign('instruments', newInstruments);
    Haptics.selectionAsync();
  };

  // Запустить миссию
  const launchMission = () => {
    if (missionRunning) return;

    setMissionRunning(true);
    setMissionResult(null);
    setMissionProgress(0);

    // Анимация запуска
    Animated.sequence([
      Animated.timing(launchAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),
      Animated.timing(spacecraftAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]).start();

    // Симуляция полёта
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1;
      setMissionProgress(progress);

      if (progress >= 100) {
        clearInterval(interval);
        completeMission();
      }
    }, 50);
  };

  // Завершить миссию и показать результаты
  const completeMission = () => {
    setMissionRunning(false);

    // Рассчитываем результат на основе дизайна
    const designScore = calculateDesignScore();
    const distance = Math.min(150, 50 + designScore * 20); // а.е.
    const speed = 10 + designScore * 5; // км/с
    const missionDuration = 100 / (speed / 10); // лет
    const discoveries = spacecraftDesign.instruments.length * 2;

    const result: MissionResult = {
      distance,
      speed,
      missionDuration,
      discoveries,
      success: distance >= 30, // Считаем успешной если долетел до Нептуна
      message: generateMissionMessage(distance, discoveries),
    };

    setMissionResult(result);
    launchAnim.setValue(0);
    spacecraftAnim.setValue(0);

    Haptics.notificationAsync(
      result.success 
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning
    );
  };

  // Рассчитать оценку дизайна
  const calculateDesignScore = () => {
    let score = 0;
    
    // Масса (меньше = лучше)
    if (spacecraftDesign.mass < 1000) score += 2;
    else if (spacecraftDesign.mass < 2000) score += 1;
    
    // Мощность
    if (spacecraftDesign.power > 400) score += 2;
    else if (spacecraftDesign.power > 200) score += 1;
    
    // Антенна (больше = лучше)
    if (spacecraftDesign.antennaSize > 3) score += 2;
    else if (spacecraftDesign.antennaSize > 2) score += 1;
    
    // Тип топлива
    const fuelScores = {
      nuclear: 3,
      ion: 2,
      solar: 1,
      chemical: 0,
    };
    score += fuelScores[spacecraftDesign.fuelType];
    
    // Инструменты (до 5)
    score += spacecraftDesign.instruments.length;
    
    return Math.min(10, score) / 10;
  };

  // Сгенерировать сообщение о миссии
  const generateMissionMessage = (distance: number, discoveries: number) => {
    if (distance >= 120) {
      return 'Ваш аппарат достиг межзвёздного пространства! Вы превзошли Вояджер!';
    } else if (distance >= 50) {
      return 'Отличный результат! Вы исследовали пояс Койпера.';
    } else if (distance >= 30) {
      return 'Успех! Ваш аппарат достиг Нептуна, как Вояджер-2.';
    } else if (distance >= 10) {
      return 'Хорошо! Вы изучили Сатурн и его кольца.';
    } else {
      return 'Ваш аппарат не смог далеко улететь. Попробуйте улучшить дизайн!';
    }
  };

  // Сравнить с Вояджером
  const compareWithVoyager = () => {
    if (!missionResult) return null;

    const voyager1 = {
      distance: 163,
      speed: 17,
      missionDuration: 48,
      discoveries: 12,
    };

    const yourScore = missionResult.distance * 0.4 + missionResult.discoveries * 10;
    const voyagerScore = voyager1.distance * 0.4 + voyager1.discoveries * 10;
    const percentage = Math.round((yourScore / voyagerScore) * 100);

    return {
      percentage,
      better: yourScore > voyagerScore,
      message: `Вы достигли ${percentage}% от успеха Вояджера-1`,
    };
  };

  // Сбросить дизайн
  const resetDesign = () => {
    setSpacecraftDesign({
      name: 'Мой Вояджер',
      mass: 825,
      power: 470,
      antennaSize: 3.7,
      fuelType: 'nuclear',
      instruments: ['Камера', 'Магнетометр', 'Детектор частиц'],
    });
    setMissionResult(null);
    setSelectedGoal(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // Выбрать цель миссии
  const selectGoal = (planetId: string) => {
    Haptics.selectionAsync();
    setSelectedGoal(prev => prev === planetId ? null : planetId);
  };

  const comparison = missionResult ? compareWithVoyager() : null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Заголовок */}
        <LinearGradient
          colors={['#0A0E17', '#1A4C3C']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <Text style={styles.subtitle}>КОСМИЧЕСКИЙ КОНСТРУКТОР</Text>
            <Text style={styles.title}>Создай свой Вояджер</Text>
            <Text style={styles.tagline}>Спроектируй аппарат и запусти его в космос</Text>
            
            {/* Быстрые действия */}
            <View style={styles.quickActions}>
              <TouchableOpacity 
                style={styles.quickAction}
                onPress={() => setShowDesignModal(true)}
              >
                <Ionicons name="construct" size={20} color="#48C9FF" />
                <Text style={styles.quickActionText}>Конструктор</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.quickAction, { marginLeft: 10 }]}
                onPress={resetDesign}
              >
                <Ionicons name="refresh" size={20} color="#FF5757" />
                <Text style={[styles.quickActionText, { color: '#FF5757' }]}>Сбросить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* Дизайн аппарата */}
        <View style={styles.designCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: 'rgba(72, 201, 255, 0.1)' }]}>
              <Ionicons name="rocket-outline" size={28} color="#48C9FF" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>{spacecraftDesign.name}</Text>
              <Text style={styles.sectionSubtitle}>Ваш космический аппарат</Text>
            </View>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => setShowDesignModal(true)}
            >
              <Ionicons name="create-outline" size={20} color="#48C9FF" />
            </TouchableOpacity>
          </View>

          {/* Визуализация аппарата */}
          <View style={styles.spacecraftVisualization}>
            <Svg width={200} height={150} viewBox="0 0 200 150">
              {/* Корпус */}
              <Rect x={80} y={40} width={40} height={70} rx={5} fill="#4A5568" />
              
              {/* Антенна */}
              <Line x1={100} y1={10} x2={100} y2={40} stroke="#48C9FF" strokeWidth="3" />
              <Circle cx={100} cy={10} r={5} fill="#48C9FF" />
              
              {/* Солнечные панели */}
              <Rect x={30} y={55} width={20} height={40} rx={2} fill="#FFC857" />
              <Rect x={150} y={55} width={20} height={40} rx={2} fill="#FFC857" />
              
              {/* Инструменты */}
              {spacecraftDesign.instruments.map((_, index) => {
                const x = 85 + (index % 3) * 10;
                const y = 45 + Math.floor(index / 3) * 15;
                return (
                  <Rect key={index} x={x} y={y} width={8} height={8} rx={1} fill="#9D4EDD" />
                );
              })}
              
              {/* Двигатель */}
              <Polygon points="85,110 115,110 100,130" fill="#FF5757" />
            </Svg>
          </View>

          {/* Параметры аппарата */}
          <View style={styles.designSpecs}>
            <View style={styles.specItem}>
              <Ionicons name="cube-outline" size={18} color="#48C9FF" />
              <Text style={styles.specLabel}>Масса:</Text>
              <Text style={styles.specValue}>{spacecraftDesign.mass} кг</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons name="flash-outline" size={18} color="#48C9FF" />
              <Text style={styles.specLabel}>Мощность:</Text>
              <Text style={styles.specValue}>{spacecraftDesign.power} Вт</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons name="wifi-outline" size={18} color="#48C9FF" />
              <Text style={styles.specLabel}>Антенна:</Text>
              <Text style={styles.specValue}>{spacecraftDesign.antennaSize.toFixed(1)} м</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons 
                name={spacecraftDesign.fuelType === 'nuclear' ? 'alert-circle' : 'flame'} 
                size={18} 
                color="#48C9FF" 
              />
              <Text style={styles.specLabel}>Двигатель:</Text>
              <Text style={styles.specValue}>
                {spacecraftDesign.fuelType === 'nuclear' ? 'Ядерный' :
                 spacecraftDesign.fuelType === 'ion' ? 'Ионный' :
                 spacecraftDesign.fuelType === 'solar' ? 'Солнечный' : 'Химический'}
              </Text>
            </View>
          </View>

          {/* Инструменты */}
          <View style={styles.instrumentsSection}>
            <Text style={styles.instrumentsTitle}>Научные инструменты:</Text>
            <View style={styles.instrumentsList}>
              {spacecraftDesign.instruments.map((instrument, index) => (
                <View key={index} style={styles.instrumentBadge}>
                  <Ionicons 
                    name={
                      instrument === 'Камера' ? 'camera' :
                      instrument === 'Магнетометр' ? 'magnet' :
                      instrument === 'Детектор частиц' ? 'warning' : 'color-filter'
                    } 
                    size={14} 
                    color="#9D4EDD" 
                  />
                  <Text style={styles.instrumentText}>{instrument}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.instrumentsHint}>
              {spacecraftDesign.instruments.length}/5 инструментов
            </Text>
          </View>
        </View>

        {/* Цели миссии */}
        <View style={styles.goalsCard}>
          <Text style={styles.sectionTitle}>🎯 Выберите цель миссии</Text>
          <Text style={styles.goalsDescription}>
            {selectedGoal 
              ? `Выбрано: ${planets.find(p => p.id === selectedGoal)?.name || ''}`
              : 'Выберите цель для вашей миссии'
            }
          </Text>
          <View style={styles.goalsList}>
            {planets.map((planet) => {
              const isSelected = selectedGoal === planet.id;
              const isCompleted = missionResult?.distance >= planet.distance;
              
              return (
                <TouchableOpacity
                  key={planet.id}
                  style={[
                    styles.goalItem,
                    isSelected && styles.goalItemSelected,
                    isCompleted && styles.goalItemCompleted,
                  ]}
                  onPress={() => selectGoal(planet.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.goalIcon, { backgroundColor: planet.color }]}>
                    <Ionicons name="planet" size={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.goalContent}>
                    <Text style={styles.goalName}>{planet.name}</Text>
                    <Text style={styles.goalDistance}>{planet.distance} а.е.</Text>
                  </View>
                  <View style={styles.goalStatus}>
                    {isCompleted && (
                      <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                    )}
                    {isSelected && !isCompleted && (
                      <View style={styles.selectedIndicator}>
                        <Ionicons name="checkmark" size={16} color="#48C9FF" />
                      </View>
                    )}
                    {!isSelected && !isCompleted && (
                      <View style={styles.unselectedIndicator} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Запуск миссии */}
        <View style={styles.launchCard}>
          <Text style={styles.sectionTitle}>🚀 Запуск миссии</Text>
          
          {missionRunning ? (
            <View style={styles.missionRunning}>
              <Text style={styles.missionRunningText}>Миссия выполняется...</Text>
              <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${missionProgress}%` }]} />
                <Text style={styles.progressText}>{missionProgress}%</Text>
              </View>
              
              <Animated.View 
                style={[
                  styles.animationContainer,
                  {
                    transform: [
                      { translateY: spacecraftAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -100]
                      })}
                    ]
                  }
                ]}
              >
                <Ionicons name="rocket" size={50} color="#48C9FF" />
              </Animated.View>
              
              <Text style={styles.missionHint}>
                {selectedGoal 
                  ? `Изучение ${planets.find(p => p.id === selectedGoal)?.name || 'цели'}...`
                  : 'Набор скорости...'
                }
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.launchDescription}>
                Запустите свой аппарат и посмотрите, как далеко он сможет улететь!
              </Text>
              
              <TouchableOpacity 
                style={[
                  styles.launchButton,
                  missionResult?.success ? styles.launchButtonSuccess : styles.launchButtonNormal,
                  !selectedGoal && styles.launchButtonDisabled,
                ]}
                onPress={launchMission}
                disabled={!selectedGoal}
                activeOpacity={0.7}
              >
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Ionicons 
                    name={missionResult ? "refresh" : "rocket"} 
                    size={32} 
                    color="#FFFFFF" 
                  />
                </Animated.View>
                <Text style={styles.launchButtonText}>
                  {!selectedGoal 
                    ? 'Выберите цель'
                    : missionResult 
                    ? 'Запустить снова'
                    : 'Запустить миссию'
                  }
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Результаты миссии */}
        {missionResult && (
          <View style={styles.resultsCard}>
            <View style={styles.resultsHeader}>
              <View style={[
                styles.missionStatus,
                { backgroundColor: missionResult.success ? '#10B98120' : '#EF444420' }
              ]}>
                <Ionicons 
                  name={missionResult.success ? "checkmark-circle" : "alert-circle"} 
                  size={20} 
                  color={missionResult.success ? "#10B981" : "#EF4444"} 
                />
                <Text style={[
                  styles.missionStatusText,
                  { color: missionResult.success ? "#10B981" : "#EF4444" }
                ]}>
                  {missionResult.success ? 'МИССИЯ УСПЕШНА' : 'МИССИЯ ЗАВЕРШЕНА'}
                </Text>
              </View>
              
              <Text style={styles.missionMessage}>{missionResult.message}</Text>
            </View>

            <View style={styles.resultsGrid}>
              <View style={styles.resultItem}>
                <Text style={styles.resultValue}>{missionResult.distance.toFixed(1)}</Text>
                <Text style={styles.resultLabel}>а.е. пройдено</Text>
                <Text style={styles.resultComparison}>
                  Вояджер-1: 163 а.е.
                </Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultValue}>{missionResult.speed.toFixed(1)}</Text>
                <Text style={styles.resultLabel}>км/с скорость</Text>
                <Text style={styles.resultComparison}>
                  Вояджер-1: 17 км/с
                </Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultValue}>{missionResult.missionDuration.toFixed(0)}</Text>
                <Text style={styles.resultLabel}>лет полёта</Text>
                <Text style={styles.resultComparison}>
                  Вояджер: 48 лет
                </Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultValue}>{missionResult.discoveries}</Text>
                <Text style={styles.resultLabel}>открытий</Text>
                <Text style={styles.resultComparison}>
                  Вояджер: 12 главных
                </Text>
              </View>
            </View>

            {/* Сравнение с Вояджером */}
            {comparison && (
              <View style={styles.comparisonCard}>
                <Text style={styles.comparisonTitle}>Сравнение с Вояджером-1</Text>
                <View style={styles.comparisonBar}>
                  <View 
                    style={[
                      styles.comparisonFill, 
                      { 
                        width: `${Math.min(100, comparison.percentage)}%`,
                        backgroundColor: comparison.better ? '#10B981' : '#48C9FF'
                      }
                    ]} 
                  />
                  <Text style={styles.comparisonPercentage}>{comparison.percentage}%</Text>
                </View>
                <Text style={styles.comparisonMessage}>{comparison.message}</Text>
                {comparison.better && (
                  <View style={styles.achievementBadge}>
                    <Ionicons name="trophy" size={16} color="#FFC857" />
                    <Text style={styles.achievementText}>Вы превзошли Вояджер!</Text>
                  </View>
                )}
              </View>
            )}

            {/* Советы по улучшению */}
            {!missionResult.success && (
              <View style={styles.tipsCard}>
                <Text style={styles.tipsTitle}>💡 Советы для следующей миссии:</Text>
                <View style={styles.tipsList}>
                  <Text style={styles.tip}>• Уменьшите массу аппарата</Text>
                  <Text style={styles.tip}>• Увеличьте мощность двигателя</Text>
                  <Text style={styles.tip}>• Добавьте больше научных инструментов</Text>
                  <Text style={styles.tip}>• Используйте ядерный двигатель</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Информация о проектировании */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons name="school-outline" size={32} color="#FFC857" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Как спроектировать лучший аппарат?</Text>
            <Text style={styles.infoText}>
              Вояджеры весят всего 825 кг, но несут 11 научных инструментов.
              Их ядерные генераторы работают уже 48 лет. Чтобы превзойти их,
              нужно найти баланс между массой, мощностью и научным оборудованием.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Модальное окно конструктора */}
      <Modal
        visible={showDesignModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDesignModal(false)}
      >
        <SafeAreaView style={styles.modalSafeArea}>
          <View style={styles.modalOverlay} onTouchEnd={() => setShowDesignModal(false)}>
            <View style={styles.modalContent} onTouchEnd={(e) => e.stopPropagation()}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Конструктор аппарата</Text>
                <TouchableOpacity 
                  onPress={() => setShowDesignModal(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={24} color="#A0A0C0" />
                </TouchableOpacity>
              </View>

              <ScrollView 
                style={styles.modalScroll}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollContent}
              >
                {/* Название аппарата */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Название аппарата</Text>
                  <TextInput
                    style={styles.nameInput}
                    value={spacecraftDesign.name}
                    onChangeText={(text) => updateDesign('name', text)}
                    placeholder="Введите название"
                    placeholderTextColor="#666"
                    maxLength={30}
                  />
                </View>

                {/* Масса */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>
                    Масса: {spacecraftDesign.mass} кг
                  </Text>
                  <Slider
                    style={styles.modalSlider}
                    minimumValue={100}
                    maximumValue={5000}
                    step={50}
                    value={spacecraftDesign.mass}
                    onValueChange={(value) => updateDesign('mass', value)}
                    minimumTrackTintColor="#48C9FF"
                    maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                    thumbTintColor="#48C9FF"
                  />
                  <View style={styles.sliderLabels}>
                    <Text style={styles.sliderLabel}>Лёгкий (100 кг)</Text>
                    <Text style={styles.sliderLabel}>Тяжёлый (5000 кг)</Text>
                  </View>
                </View>

                {/* Мощность */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>
                    Мощность: {spacecraftDesign.power} Вт
                  </Text>
                  <Slider
                    style={styles.modalSlider}
                    minimumValue={100}
                    maximumValue={1000}
                    step={50}
                    value={spacecraftDesign.power}
                    onValueChange={(value) => updateDesign('power', value)}
                    minimumTrackTintColor="#48C9FF"
                    maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                    thumbTintColor="#48C9FF"
                  />
                  <View style={styles.sliderLabels}>
                    <Text style={styles.sliderLabel}>Малая (100 Вт)</Text>
                    <Text style={styles.sliderLabel}>Большая (1000 Вт)</Text>
                  </View>
                </View>

                {/* Размер антенны */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>
                    Антенна: {spacecraftDesign.antennaSize.toFixed(1)} м
                  </Text>
                  <Slider
                    style={styles.modalSlider}
                    minimumValue={1}
                    maximumValue={10}
                    step={0.1}
                    value={spacecraftDesign.antennaSize}
                    onValueChange={(value) => updateDesign('antennaSize', value)}
                    minimumTrackTintColor="#48C9FF"
                    maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                    thumbTintColor="#48C9FF"
                  />
                  <View style={styles.sliderLabels}>
                    <Text style={styles.sliderLabel}>Маленькая (1 м)</Text>
                    <Text style={styles.sliderLabel}>Большая (10 м)</Text>
                  </View>
                </View>

                {/* Тип двигателя */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Тип двигателя</Text>
                  <View style={styles.fuelButtons}>
                    {[
                      { id: 'chemical', name: 'Химический', icon: 'flame', color: '#FF5757' },
                      { id: 'solar', name: 'Солнечный', icon: 'sunny', color: '#FFC857' },
                      { id: 'ion', name: 'Ионный', icon: 'flash', color: '#48C9FF' },
                      { id: 'nuclear', name: 'Ядерный', icon: 'alert-circle', color: '#10B981' },
                    ].map((fuel) => (
                      <TouchableOpacity
                        key={fuel.id}
                        style={[
                          styles.fuelButton,
                          spacecraftDesign.fuelType === fuel.id && styles.fuelButtonSelected,
                          { borderColor: fuel.color }
                        ]}
                        onPress={() => updateDesign('fuelType', fuel.id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons 
                          name={fuel.icon as any} 
                          size={20} 
                          color={spacecraftDesign.fuelType === fuel.id ? fuel.color : '#A0A0C0'} 
                        />
                        <Text style={[
                          styles.fuelButtonText,
                          spacecraftDesign.fuelType === fuel.id && { color: fuel.color, fontWeight: 'bold' }
                        ]}>
                          {fuel.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Научные инструменты */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>
                    Научные инструменты ({spacecraftDesign.instruments.length}/5)
                  </Text>
                  <Text style={styles.modalSectionSubtitle}>
                    Выберите до 5 инструментов для вашей миссии
                  </Text>
                  
                  <View style={styles.instrumentsGrid}>
                    {availableInstruments.map((instrument) => {
                      const isSelected = spacecraftDesign.instruments.includes(instrument.name);
                      return (
                        <TouchableOpacity
                          key={instrument.id}
                          style={[
                            styles.instrumentButton,
                            isSelected && styles.instrumentButtonSelected,
                          ]}
                          onPress={() => toggleInstrument(instrument.name)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.instrumentButtonContent}>
                            <Ionicons 
                              name={instrument.icon as any} 
                              size={20} 
                              color={isSelected ? '#9D4EDD' : '#A0A0C0'} 
                            />
                            <Text style={[
                              styles.instrumentButtonText,
                              isSelected && styles.instrumentButtonTextSelected,
                            ]}>
                              {instrument.name}
                            </Text>
                          </View>
                          <Text style={styles.instrumentDescription}>
                            {instrument.description}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </ScrollView>

              <TouchableOpacity 
                style={styles.modalDoneButton}
                onPress={() => setShowDesignModal(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalDoneButtonText}>Готово</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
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
  designCard: {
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
    marginBottom: 20,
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
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#A0A0C0',
  },
  editButton: {
    marginLeft: 'auto',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spacecraftVisualization: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 15,
  },
  designSpecs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  specItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  specLabel: {
    fontSize: 14,
    color: '#A0A0C0',
    marginLeft: 8,
    marginRight: 4,
  },
  specValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  instrumentsSection: {
    marginTop: 10,
  },
  instrumentsTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 10,
    fontWeight: '600',
  },
  instrumentsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  instrumentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(157, 78, 221, 0.1)',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(157, 78, 221, 0.2)',
  },
  instrumentText: {
    fontSize: 12,
    color: '#9D4EDD',
    marginLeft: 6,
    fontWeight: '600',
  },
  instrumentsHint: {
    fontSize: 12,
    color: '#A0A0C0',
    marginTop: 8,
    fontStyle: 'italic',
  },
  launchCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
    alignItems: 'center',
  },
  launchDescription: {
    fontSize: 14,
    color: '#B0B0D0',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  launchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    paddingHorizontal: 30,
    paddingVertical: 18,
    width: '100%',
  },
  launchButtonNormal: {
    backgroundColor: '#9D4EDD',
  },
  launchButtonSuccess: {
    backgroundColor: '#10B981',
  },
  launchButtonDisabled: {
    backgroundColor: '#666',
    opacity: 0.7,
  },
  launchButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  missionRunning: {
    width: '100%',
    alignItems: 'center',
  },
  missionRunningText: {
    fontSize: 18,
    color: '#48C9FF',
    fontWeight: '600',
    marginBottom: 20,
  },
  progressContainer: {
    width: '100%',
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 30,
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#48C9FF',
    borderRadius: 15,
  },
  progressText: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    textAlign: 'center',
    lineHeight: 30,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  animationContainer: {
    marginVertical: 20,
  },
  missionHint: {
    fontSize: 14,
    color: '#A0A0C0',
    marginTop: 20,
    fontStyle: 'italic',
  },
  resultsCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  resultsHeader: {
    marginBottom: 20,
  },
  missionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 15,
  },
  missionStatusText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  missionMessage: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 22,
  },
  resultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  resultItem: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#48C9FF',
    marginBottom: 5,
  },
  resultLabel: {
    fontSize: 12,
    color: '#A0A0C0',
    marginBottom: 8,
  },
  resultComparison: {
    fontSize: 10,
    color: '#FFC857',
    fontStyle: 'italic',
  },
  comparisonCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  comparisonTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 12,
    fontWeight: '600',
  },
  comparisonBar: {
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    marginBottom: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  comparisonFill: {
    height: '100%',
    borderRadius: 15,
  },
  comparisonPercentage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    textAlign: 'center',
    lineHeight: 30,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  comparisonMessage: {
    fontSize: 14,
    color: '#B0B0D0',
    textAlign: 'center',
    marginBottom: 10,
  },
  achievementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 200, 87, 0.1)',
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 87, 0.2)',
  },
  achievementText: {
    fontSize: 12,
    color: '#FFC857',
    marginLeft: 6,
    fontWeight: '600',
  },
  tipsCard: {
    backgroundColor: 'rgba(255, 200, 87, 0.08)',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 87, 0.15)',
  },
  tipsTitle: {
    fontSize: 16,
    color: '#FFC857',
    marginBottom: 10,
    fontWeight: '600',
  },
  tipsList: {
    marginLeft: 10,
  },
  tip: {
    fontSize: 14,
    color: '#E0E0FF',
    marginBottom: 6,
    lineHeight: 18,
  },
  goalsCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  goalsDescription: {
    fontSize: 14,
    color: '#B0B0D0',
    marginBottom: 15,
    textAlign: 'center',
  },
  goalsList: {
    marginTop: 10,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  goalItemSelected: {
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    borderColor: 'rgba(72, 201, 255, 0.3)',
    borderWidth: 2,
  },
  goalItemCompleted: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  goalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  goalContent: {
    flex: 1,
  },
  goalName: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  goalDistance: {
    fontSize: 12,
    color: '#A0A0C0',
    marginTop: 2,
  },
  goalStatus: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#48C9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unselectedIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#666',
  },
  infoCard: {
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
  },
  // Стили для модального окна
  modalSafeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0A0E17',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: height * 0.85,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modalScroll: {
    maxHeight: height * 0.6,
  },
  modalScrollContent: {
    paddingHorizontal: 20,
  },
  modalSection: {
    marginBottom: 25,
  },
  modalSectionTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 12,
    fontWeight: '600',
  },
  modalSectionSubtitle: {
    fontSize: 14,
    color: '#A0A0C0',
    marginBottom: 15,
  },
  nameInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  modalSlider: {
    width: '100%',
    height: 40,
    marginBottom: 5,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 12,
    color: '#A0A0C0',
  },
  fuelButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  fuelButton: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  fuelButtonSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  fuelButtonText: {
    fontSize: 14,
    color: '#A0A0C0',
    marginLeft: 8,
  },
  instrumentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  instrumentButton: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  instrumentButtonSelected: {
    backgroundColor: 'rgba(157, 78, 221, 0.1)',
    borderColor: 'rgba(157, 78, 221, 0.3)',
  },
  instrumentButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  instrumentButtonText: {
    fontSize: 14,
    color: '#A0A0C0',
    marginLeft: 8,
    flex: 1,
  },
  instrumentButtonTextSelected: {
    color: '#9D4EDD',
    fontWeight: '600',
  },
  instrumentDescription: {
    fontSize: 11,
    color: '#A0A0C0',
    lineHeight: 14,
  },
  modalDoneButton: {
    backgroundColor: '#9D4EDD',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
  },
  modalDoneButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});