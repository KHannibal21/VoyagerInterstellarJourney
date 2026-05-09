// app/(tabs)/index.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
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
  useWindowDimensions,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function MissionScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);

  // Основные вехи миссии
  const missionMilestones = useMemo(() => [
    {
      id: 1,
      year: '1977',
      event: 'Запуск',
      detail: 'Два аппарата покидают Землю',
      icon: 'rocket',
      color: '#FFA726',
      screen: null,
    },
    {
      id: 2,
      year: '1979-1981',
      event: 'Внешние планеты',
      detail: 'Исследование Юпитера и Сатурна',
      icon: 'planet',
      color: '#48C9FF',
      screen: 'discoveries',
    },
    {
      id: 3,
      year: '1986-1989',
      event: 'Гиганты',
      detail: 'Первый облёт Урана и Нептуна',
      icon: 'planet-outline',
      color: '#9D4EDD',
      screen: 'discoveries',
    },
    {
      id: 4,
      year: '2012',
      event: 'Исторический рубеж',
      detail: 'Вояджер-1 покидает Солнечную систему',
      icon: 'star',
      color: '#FFC857',
      screen: 'interstellar_border',
    },
    {
      id: 5,
      year: '2025',
      event: '48 лет в пути',
      detail: 'Оба аппарата всё ещё передают данные',
      icon: 'infinite',
      color: '#4CC9F0',
      screen: null,
    },
  ], []);

  // Быстрые действия
  const quickActions = useMemo(() => [
    {
      id: 1,
      title: 'Исследовать открытия',
      description: 'Научные данные с планет-гигантов',
      icon: 'globe-outline',
      color: '#48C9FF',
      screen: 'discoveries',
    },
    {
      id: 2,
      title: 'Технологии миссии',
      description: 'Симуляции и расчёты',
      icon: 'calculator-outline',
      color: '#9D4EDD',
      screen: 'technology',
    },
    {
      id: 3,
      title: 'Золотая пластинка',
      description: 'Послание внеземным цивилизациям',
      icon: 'musical-notes-outline',
      color: '#FFC857',
      screen: 'golden_record',
    },
    {
      id: 4,
      title: 'За гранью системы',
      description: 'Межзвёздное пространство',
      icon: 'infinite-outline',
      color: '#4CC9F0',
      screen: 'interstellar_border',
    },
    {
      id: 5,
      title: 'Создать свой аппарат',
      description: 'Конструктор космического корабля',
      icon: 'rocket-outline',
      color: '#FF5757',
      screen: 'experiment',
    },
  ], []);

  // Статистика
  const statistics = useMemo(() => [
    { value: '48', label: 'лет в пути', icon: 'time-outline' },
    { value: '163', label: 'а.е. от Земли', icon: 'navigate-outline' },
    { value: '4', label: 'планеты изучено', icon: 'planet-outline' },
    { value: '55', label: 'языков на диске', icon: 'language-outline' },
  ], []);

  // Интересные факты
  const facts = useMemo(() => [
    {
      icon: '💡',
      text: 'Сигнал от Вояджера-1 идёт до Земли 22 часа при мощности всего 23 Вт',
    },
    {
      icon: '⚡',
      text: 'Рекорд скорости среди рукотворных объектов — 17 км/с относительно Солнца',
    },
    {
      icon: '📡',
      text: 'Скорость передачи данных — всего 160 бит/с из-за огромного расстояния',
    },
  ], []);

  // Рассчитываем высоту элементов на основе высоты экрана
  const dynamicStyles = useMemo(() => {
    const isSmallScreen = height < 700;
    return {
      heroTitleSize: isSmallScreen ? 42 : 52,
      heroTaglineSize: isSmallScreen ? 16 : 18,
      sectionTitleSize: isSmallScreen ? 20 : 22,
      milestoneCardWidth: isSmallScreen ? 160 : 180,
      actionCardHeight: isSmallScreen ? 140 : 160,
      recordTitleSize: isSmallScreen ? 18 : 20,
    };
  }, [height]);

  const handlePressIn = (id: number) => {
    setActiveFeature(id);
  };

  const handlePressOut = () => {
    setTimeout(() => setActiveFeature(null), 100);
  };

  const handlePress = (screen: string | null) => {
    if (screen) {
      router.push(`/(tabs)/${screen}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        removeClippedSubviews={true}
        keyboardShouldPersistTaps="handled"
      >
        {/* Герой-секция */}
        <LinearGradient
          colors={['#0A0E17', '#1A2D3C']}
          style={styles.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroSubtitle}>САМАЯ ДАЛЬНЯЯ МИССИЯ</Text>
            <Text style={[styles.heroTitle, { fontSize: dynamicStyles.heroTitleSize }]}>
              Вояджер
            </Text>
            <Text style={[styles.heroTagline, { fontSize: dynamicStyles.heroTaglineSize }]}>
              Два космических аппарата, путешествующих за пределы Солнечной системы
            </Text>
            
            {/* Кнопка быстрого старта */}
            <TouchableOpacity 
              style={styles.exploreButton}
              onPress={() => handlePress('discoveries')}
              activeOpacity={0.8}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="rocket" size={20} color="#FFFFFF" />
              <Text style={styles.exploreButtonText}>Начать исследование</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Статистика */}
        <View style={styles.statsSection}>
          <View style={styles.statsGrid}>
            {statistics.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <Ionicons name={stat.icon as any} size={22} color="#48C9FF" />
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Основная информация */}
        <View style={styles.infoCard}>
          <Text style={[styles.sectionTitle, { fontSize: dynamicStyles.sectionTitleSize }]}>
            🚀 О миссии
          </Text>
          <Text style={styles.infoText}>
            Вояджеры — два космических аппарата, запущенных NASA в 1977 году для 
            исследования внешних планет Солнечной системы. Благодаря уникальному 
            расположению планет, они смогли посетить Юпитер, Сатурн, Уран и Нептун 
            за один полёт, используя гравитационные манёвры.
          </Text>
          
          <TouchableOpacity 
            style={styles.learnMoreButton}
            onPress={() => handlePress('discoveries')}
            activeOpacity={0.7}
          >
            <Text style={styles.learnMoreText}>Узнать больше об открытиях</Text>
            <Ionicons name="arrow-forward" size={16} color="#48C9FF" />
          </TouchableOpacity>
        </View>

        {/* Вехи миссии */}
        <View style={styles.milestonesCard}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { fontSize: dynamicStyles.sectionTitleSize }]}>
              ⏳ Основные вехи
            </Text>
            <TouchableOpacity 
              onPress={() => handlePress('interstellar_border')}
              activeOpacity={0.7}
            >
              <Text style={styles.viewAll}>История →</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.milestonesScroll}
            contentContainerStyle={styles.milestonesContent}
            decelerationRate="fast"
          >
            {missionMilestones.map((milestone) => (
              <TouchableOpacity
                key={milestone.id}
                style={[
                  styles.milestoneCard,
                  { 
                    borderColor: milestone.color,
                    width: dynamicStyles.milestoneCardWidth,
                  }
                ]}
                onPress={() => handlePress(milestone.screen)}
                activeOpacity={milestone.screen ? 0.7 : 1}
                disabled={!milestone.screen}
              >
                <View style={[styles.milestoneIcon, { backgroundColor: milestone.color + '20' }]}>
                  <Ionicons name={milestone.icon as any} size={22} color={milestone.color} />
                </View>
                <Text style={styles.milestoneYear}>{milestone.year}</Text>
                <Text style={styles.milestoneEvent}>{milestone.event}</Text>
                <Text style={styles.milestoneDetail}>{milestone.detail}</Text>
                {milestone.screen ? (
                  <View style={styles.milestoneArrow}>
                    <Ionicons name="arrow-forward" size={16} color={milestone.color} />
                  </View>
                ) : (
                  <View style={styles.milestoneLocked}>
                    <Ionicons name="lock-closed" size={12} color="#666" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Быстрые действия */}
        <View style={styles.actionsCard}>
          <Text style={[styles.sectionTitle, { fontSize: dynamicStyles.sectionTitleSize }]}>
            ⚡ Исследовать приложение
          </Text>
          <Text style={styles.sectionSubtitle}>
            Выберите раздел для более глубокого изучения
          </Text>
          
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => {
              const isActive = activeFeature === action.id;
              return (
                <TouchableOpacity
                  key={action.id}
                  style={[
                    styles.actionCard,
                    { 
                      borderColor: action.color + '30',
                      height: dynamicStyles.actionCardHeight,
                      transform: [{ scale: isActive ? 0.98 : 1 }],
                      opacity: isActive ? 0.9 : 1,
                    }
                  ]}
                  onPress={() => handlePress(action.screen)}
                  onPressIn={() => handlePressIn(action.id)}
                  onPressOut={handlePressOut}
                  activeOpacity={0.7}
                >
                  <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                    <Ionicons name={action.icon as any} size={26} color={action.color} />
                  </View>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionDescription}>{action.description}</Text>
                  <View style={[styles.actionArrow, { backgroundColor: action.color + '20' }]}>
                    <Ionicons name="arrow-forward" size={16} color={action.color} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Интересные факты */}
        <View style={styles.factsCard}>
          <View style={styles.factsHeader}>
            <Ionicons name="bulb-outline" size={26} color="#FFC857" />
            <Text style={[styles.sectionTitle, { fontSize: dynamicStyles.sectionTitleSize, marginLeft: 10 }]}>
              Интересные факты
            </Text>
          </View>
          
          {facts.map((fact, index) => (
            <View key={index} style={styles.factItem}>
              <Text style={styles.factIcon}>{fact.icon}</Text>
              <Text style={styles.factText}>{fact.text}</Text>
            </View>
          ))}
          
          <TouchableOpacity 
            style={styles.techButton}
            onPress={() => handlePress('technology')}
            activeOpacity={0.7}
          >
            <Ionicons name="calculator" size={20} color="#48C9FF" />
            <Text style={styles.techButtonText}>Узнать технические детали</Text>
          </TouchableOpacity>
        </View>

        {/* Золотая пластинка */}
        <View style={styles.goldenRecordCard}>
          <LinearGradient
            colors={['#9D4EDD20', '#9D4EDD10']}
            style={styles.goldenRecordContent}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.recordIcon}>
              <Ionicons name="musical-notes" size={36} color="#9D4EDD" />
            </View>
            <View style={styles.recordText}>
              <Text style={[styles.recordTitle, { fontSize: dynamicStyles.recordTitleSize }]}>
                Послание внеземным цивилизациям
              </Text>
              <Text style={styles.recordDescription}>
                55 приветствий на разных языках, звуки Земли и музыка — всё это 
                записано на Золотой пластинке, установленной на каждом аппарате.
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.listenButton}
              onPress={() => handlePress('golden_record')}
              activeOpacity={0.8}
            >
              <Ionicons name="play-circle" size={20} color="#FFFFFF" />
              <Text style={styles.listenButtonText}>Слушать послания</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Создать свой аппарат */}
        <View style={styles.experimentCard}>
          <View style={styles.experimentContent}>
            <View style={styles.experimentText}>
              <Text style={styles.experimentTitle}>Стань космическим инженером</Text>
              <Text style={styles.experimentDescription}>
                Спроектируйте свой космический аппарат и запустите его в виртуальный космос.
                Сможете ли вы превзойти Вояджер?
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.designButton}
              onPress={() => handlePress('experiment')}
              activeOpacity={0.8}
            >
              <Ionicons name="construct" size={20} color="#FFFFFF" />
              <Text style={styles.designButtonText}>Создать аппарат</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Навигационная подсказка */}
        <View style={styles.navigationHint}>
          <Text style={styles.hintText}>
            Используйте нижнюю панель для быстрой навигации по всем разделам
          </Text>
          <View style={styles.hintIcons}>
            <Ionicons name="chevron-down" size={14} color="#9D4EDD" />
            <Ionicons name="chevron-down" size={14} color="#9D4EDD" />
            <Ionicons name="chevron-down" size={14} color="#9D4EDD" />
          </View>
        </View>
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
    paddingBottom: Platform.OS === 'ios' ? 90 : 70,
  },
  hero: {
    paddingTop: Platform.OS === 'ios' ? 20 : 30,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
  },
  heroContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#48C9FF',
    letterSpacing: 2,
    marginBottom: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroTitle: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  heroTagline: {
    color: '#B0B0D0',
    marginBottom: 28,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: '90%',
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#48C9FF',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: '#48C9FF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  statValue: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#A0A0C0',
    marginTop: 4,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 14,
  },
  infoText: {
    fontSize: 15,
    color: '#B0B0D0',
    lineHeight: 22,
    marginBottom: 18,
  },
  learnMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  learnMoreText: {
    color: '#48C9FF',
    fontSize: 15,
    fontWeight: '600',
    marginRight: 6,
  },
  milestonesCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAll: {
    color: '#9D4EDD',
    fontSize: 14,
    fontWeight: '600',
  },
  milestonesScroll: {
    marginLeft: -8,
  },
  milestonesContent: {
    paddingHorizontal: 8,
    paddingRight: 20,
  },
  milestoneCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 14,
    marginRight: 12,
    borderWidth: 2,
    position: 'relative',
  },
  milestoneIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  milestoneYear: {
    fontSize: 13,
    color: '#48C9FF',
    fontWeight: '600',
    marginBottom: 4,
  },
  milestoneEvent: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  milestoneDetail: {
    fontSize: 11,
    color: '#A0A0C0',
    lineHeight: 15,
    marginBottom: 8,
  },
  milestoneArrow: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  milestoneLocked: {
    position: 'absolute',
    top: 14,
    right: 14,
    opacity: 0.5,
  },
  actionsCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#A0A0C0',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    position: 'relative',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  actionDescription: {
    fontSize: 13,
    color: '#B0B0D0',
    lineHeight: 18,
    paddingRight: 30,
  },
  actionArrow: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  factsCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.1)',
  },
  factsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  factItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  factIcon: {
    fontSize: 22,
    marginRight: 12,
    marginTop: 2,
  },
  factText: {
    flex: 1,
    fontSize: 15,
    color: '#E0E0FF',
    lineHeight: 20,
  },
  techButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(72, 201, 255, 0.1)',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(72, 201, 255, 0.2)',
  },
  techButtonText: {
    color: '#48C9FF',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  goldenRecordCard: {
    marginHorizontal: 20,
    marginBottom: 18,
  },
  goldenRecordContent: {
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(157, 78, 221, 0.2)',
  },
  recordIcon: {
    alignItems: 'center',
    marginBottom: 16,
  },
  recordText: {
    marginBottom: 18,
  },
  recordTitle: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  recordDescription: {
    fontSize: 15,
    color: '#E0E0FF',
    lineHeight: 21,
    textAlign: 'center',
  },
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9D4EDD',
    borderRadius: 14,
    padding: 14,
  },
  listenButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  experimentCard: {
    backgroundColor: 'rgba(26, 31, 60, 0.6)',
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 87, 87, 0.1)',
  },
  experimentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  experimentText: {
    flex: 1,
    marginRight: 16,
  },
  experimentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  experimentDescription: {
    fontSize: 13,
    color: '#B0B0D0',
    lineHeight: 18,
  },
  designButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF5757',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexShrink: 0,
  },
  designButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  navigationHint: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 30,
    marginTop: 10,
  },
  hintText: {
    color: '#9D4EDD',
    fontSize: 13,
    marginBottom: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  hintIcons: {
    flexDirection: 'row',
  },
});