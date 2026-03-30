import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  PanResponder,
  GestureResponderEvent,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton } from '../../components/ui';
import { colors } from '../../constants/colors';
import Svg, { Rect, Line, G, Circle } from 'react-native-svg';

type Props = NativeStackScreenProps<RootStackParamList, 'AnnotationEditor'>;

type AnnotationTool = 'rect' | 'arrow' | 'text' | 'pen' | 'color' | 'undo';

interface RectAnnotation {
  type: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ArrowAnnotation {
  type: 'arrow';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

type Annotation = RectAnnotation | ArrowAnnotation;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PREVIEW_WIDTH = SCREEN_WIDTH - 40;

const tools: { id: AnnotationTool; icon: string; label: string }[] = [
  { id: 'rect', icon: '⬜', label: '영역' },
  { id: 'arrow', icon: '➡️', label: '화살표' },
  { id: 'text', icon: '💬', label: '텍스트' },
  { id: 'pen', icon: '✏️', label: '그리기' },
  { id: 'color', icon: '🎨', label: '색상' },
  { id: 'undo', icon: '↩️', label: '되돌리기' },
];

export default function AnnotationEditor({ route, navigation }: Props) {
  const { imagePath } = route.params;
  const [activeTool, setActiveTool] = useState<AnnotationTool>('rect');
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [currentAnnotation, setCurrentAnnotation] = useState<Annotation | null>(null);
  const [annotationColor] = useState('#FF3B5C');

  const startPoint = useRef({ x: 0, y: 0 });

  const handleToolPress = (toolId: AnnotationTool) => {
    if (toolId === 'undo') {
      setAnnotations((prev) => prev.slice(0, -1));
      return;
    }
    setActiveTool(toolId);
  };

  const handleTouchStart = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    startPoint.current = { x: locationX, y: locationY };

    if (activeTool === 'rect') {
      setCurrentAnnotation({
        type: 'rect',
        x: locationX,
        y: locationY,
        width: 0,
        height: 0,
      });
    } else if (activeTool === 'arrow') {
      setCurrentAnnotation({
        type: 'arrow',
        fromX: locationX,
        fromY: locationY,
        toX: locationX,
        toY: locationY,
      });
    }
  };

  const handleTouchMove = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;

    if (activeTool === 'rect' && currentAnnotation?.type === 'rect') {
      setCurrentAnnotation({
        type: 'rect',
        x: Math.min(startPoint.current.x, locationX),
        y: Math.min(startPoint.current.y, locationY),
        width: Math.abs(locationX - startPoint.current.x),
        height: Math.abs(locationY - startPoint.current.y),
      });
    } else if (activeTool === 'arrow' && currentAnnotation?.type === 'arrow') {
      setCurrentAnnotation({
        ...currentAnnotation,
        toX: locationX,
        toY: locationY,
      });
    }
  };

  const handleTouchEnd = () => {
    if (currentAnnotation) {
      // Only add if it has some size
      if (
        (currentAnnotation.type === 'rect' &&
          currentAnnotation.width > 5 &&
          currentAnnotation.height > 5) ||
        (currentAnnotation.type === 'arrow' &&
          (Math.abs(currentAnnotation.toX - currentAnnotation.fromX) > 5 ||
            Math.abs(currentAnnotation.toY - currentAnnotation.fromY) > 5))
      ) {
        setAnnotations((prev) => [...prev, currentAnnotation]);
      }
      setCurrentAnnotation(null);
    }
  };

  const renderAnnotation = (ann: Annotation, index: number) => {
    if (ann.type === 'rect') {
      return (
        <G key={index}>
          <Rect
            x={ann.x}
            y={ann.y}
            width={ann.width}
            height={ann.height}
            stroke={annotationColor}
            strokeWidth={2.5}
            fill="rgba(255,59,92,0.06)"
            rx={6}
          />
          {/* Corner handles */}
          {[
            [ann.x, ann.y],
            [ann.x + ann.width, ann.y],
            [ann.x, ann.y + ann.height],
            [ann.x + ann.width, ann.y + ann.height],
          ].map(([cx, cy], i) => (
            <Circle
              key={i}
              cx={cx}
              cy={cy}
              r={5}
              fill={annotationColor}
              stroke="#1A1A2E"
              strokeWidth={2}
            />
          ))}
        </G>
      );
    }
    if (ann.type === 'arrow') {
      return (
        <G key={index}>
          <Line
            x1={ann.fromX}
            y1={ann.fromY}
            x2={ann.toX}
            y2={ann.toY}
            stroke="#FFD23F"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          {/* Arrowhead */}
          <Circle cx={ann.toX} cy={ann.toY} r={4} fill="#FFD23F" />
        </G>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>버그 영역 표시</Text>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() =>
            navigation.navigate('BugReportForm', { imagePath })
          }
        >
          <Text style={styles.doneButtonText}>완료 →</Text>
        </TouchableOpacity>
      </View>

      {/* Canvas */}
      <View style={styles.canvasWrapper}>
        <View
          style={styles.canvas}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={handleTouchStart}
          onResponderMove={handleTouchMove}
          onResponderRelease={handleTouchEnd}
        >
          <Image
            source={{ uri: `file://${imagePath}` }}
            style={styles.previewImage}
            resizeMode="contain"
          />
          <Svg style={StyleSheet.absoluteFill}>
            {annotations.map((ann, i) => renderAnnotation(ann, i))}
            {currentAnnotation && renderAnnotation(currentAnnotation, -1)}
          </Svg>
        </View>
      </View>

      {/* Toolbar */}
      <View style={styles.toolbar}>
        {tools.map((tool) => {
          const isActive =
            activeTool === tool.id && tool.id !== 'undo' && tool.id !== 'color';
          return (
            <TouchableOpacity
              key={tool.id}
              onPress={() => handleToolPress(tool.id)}
              activeOpacity={0.7}
              style={[
                styles.toolButton,
                isActive && styles.toolButtonActive,
              ]}
            >
              <Text style={styles.toolIcon}>{tool.icon}</Text>
              <Text
                style={[
                  styles.toolLabel,
                  isActive && styles.toolLabelActive,
                ]}
              >
                {tool.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090F',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#E8E6F0',
    flex: 1,
  },
  doneButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 11,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  canvasWrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },
  canvas: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: '#1A1A2E',
  },
  previewImage: {
    flex: 1,
    width: '100%',
  },
  toolbar: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  toolButton: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 13,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 3,
  },
  toolButtonActive: {
    backgroundColor: 'rgba(167,139,250,0.2)',
    borderColor: 'rgba(167,139,250,0.4)',
  },
  toolIcon: {
    fontSize: 17,
  },
  toolLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#55556A',
  },
  toolLabelActive: {
    color: colors.primaryLight,
  },
});
