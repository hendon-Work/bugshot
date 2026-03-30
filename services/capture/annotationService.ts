import { Annotation } from '../../types';
import { useCaptureStore } from '../../stores/useCaptureStore';

let idCounter = 0;

function generateId(): string {
  idCounter += 1;
  return `ann_${Date.now()}_${idCounter}`;
}

export const annotationService = {
  /**
   * Add a rectangle annotation.
   */
  addRect(x: number, y: number, width: number, height: number, color: string = '#FF3B5C'): Annotation {
    const annotation: Annotation = {
      id: generateId(),
      type: 'rect',
      x,
      y,
      width,
      height,
      color,
    };
    useCaptureStore.getState().addAnnotation(annotation);
    return annotation;
  },

  /**
   * Add an arrow annotation.
   */
  addArrow(fromX: number, fromY: number, toX: number, toY: number, color: string = '#FFD23F'): Annotation {
    const annotation: Annotation = {
      id: generateId(),
      type: 'arrow',
      fromX,
      fromY,
      toX,
      toY,
      color,
    };
    useCaptureStore.getState().addAnnotation(annotation);
    return annotation;
  },

  /**
   * Add a text annotation.
   */
  addText(x: number, y: number, text: string, color: string = '#FFD23F'): Annotation {
    const annotation: Annotation = {
      id: generateId(),
      type: 'text',
      x,
      y,
      text,
      color,
    };
    useCaptureStore.getState().addAnnotation(annotation);
    return annotation;
  },

  /**
   * Remove an annotation by ID.
   */
  remove(id: string): void {
    useCaptureStore.getState().removeAnnotation(id);
  },

  /**
   * Clear all annotations.
   */
  clearAll(): void {
    useCaptureStore.getState().clearAnnotations();
  },

  /**
   * Get current annotations.
   */
  getAll(): Annotation[] {
    return useCaptureStore.getState().annotations;
  },
};
