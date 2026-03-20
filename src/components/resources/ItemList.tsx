import styles from './DetailLists.module.css';

interface ItemListProps {
    title: string;
    items: { id: number; name: string; detail?: string }[];
    type: 'facility' | 'cupboard';
}

export default function ItemList({ title, items, type }: ItemListProps) {
    return (
        <div className={`${styles.container} glass-panel`}>
            <div className={styles.header}>
                <h3>{title}</h3>
                <button className={styles.addBtn}>+ Add</button>
            </div>

            <div className={styles.list}>
                {items.map((item) => (
                    <div key={item.id} className={styles.item}>
                        <div className={styles.icon}>
                            {type === 'facility' ? '⚡' : '📦'}
                        </div>
                        <div className={styles.content}>
                            <div className={styles.name}>{item.name}</div>
                            {item.detail && <div className={styles.detail}>{item.detail}</div>}
                        </div>
                    </div>
                ))}
                {items.length === 0 && (
                    <div className={styles.empty}>No items found.</div>
                )}
            </div>
        </div>
    );
}
