import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import TodoItem from './TodoItem';
import './SortableTodoItem.css';

export function SortableTodoItem({ todo, ...props }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: todo.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 'auto',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`sortable-todo-item ${isDragging ? 'dragging' : ''}`}
        >
            <button
                className="drag-handle"
                {...attributes}
                {...listeners}
                aria-label="Drag to reorder"
            >
                <GripVertical size={16} />
            </button>
            <TodoItem todo={todo} {...props} />
        </div>
    );
}

export default SortableTodoItem;
