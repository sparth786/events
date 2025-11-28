import React, { useState } from 'react';
import {
  IoCalendarOutline,
  IoLocationOutline,
  IoCashOutline,
  IoSettingsOutline,
  IoImageOutline,
  IoHelpCircleOutline,
  IoChevronDownOutline,
  IoAddOutline,
} from 'react-icons/io5';
import { Card, Button } from '../../common';
import { ImagePicker } from '../ImagePicker';
import type { EventDateTime, Location, CustomizableModule, QASection, QAItem } from '../../../types/event';
import styles from './EventDisplay.module.css';

export interface EventDisplayData {
  title: string;
  flyerImage: string | null;
  backgroundImage: string | null;
  dateTime: EventDateTime | null;
  location: Location | null;
  costPerPerson: number | null;
  description: string;
  customModules: CustomizableModule[];
  qaSection?: QASection;
}

export interface EventDisplayProps {
  data: EventDisplayData;
  mode: 'edit' | 'view';
  onTitleChange?: (title: string) => void;
  onFlyerImageChange?: (file: File | null) => void;
  onBackgroundImageChange?: (file: File | null) => void;
  onDateTimeClick?: () => void;
  onLocationClick?: () => void;
  onCostClick?: () => void;
  onDescriptionClick?: () => void;
  onCustomizeClick?: () => void;
  onChangeBackgroundClick?: () => void;
  phoneSection?: React.ReactNode;
  actionButtons?: React.ReactNode;
  showQuickAdd?: boolean;
  onAddQA?: () => void;
  onEditQA?: (item: QAItem) => void;
}

export const EventDisplay: React.FC<EventDisplayProps> = ({
  data,
  mode,
  onTitleChange,
  onFlyerImageChange,
  onDateTimeClick,
  onLocationClick,
  onCostClick,
  onDescriptionClick,
  onCustomizeClick,
  onChangeBackgroundClick,
  phoneSection,
  actionButtons,
  showQuickAdd = false,
  onAddQA,
  onEditQA,
}) => {
  const isEditable = mode === 'edit';
  const [expandedQA, setExpandedQA] = useState<Set<string>>(new Set());

  const toggleQAExpand = (id: string) => {
    setExpandedQA((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const formatDateTime = () => {
    if (!data.dateTime) return null;
    const date = new Date(data.dateTime.date);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${formattedDate} at ${data.dateTime.time}`;
  };

  const formatCost = () => {
    if (data.costPerPerson === null) return null;
    if (data.costPerPerson === 0) return 'Free';
    return `$${data.costPerPerson.toFixed(2)}`;
  };

  return (
    <div className={`${styles.page} ${data.backgroundImage ? styles.hasBackground : ''}`}>
      
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.leftColumn}>
            <div className={styles.flyerSection}>
              {isEditable && onFlyerImageChange ? (
                <>
                  <ImagePicker
                    imagePreview={data.flyerImage}
                    onImageSelect={onFlyerImageChange}
                    aspectRatio="portrait"
                    placeholder="Upload your event flyer"
                  />
                </>
              ) : data.flyerImage ? (
                <img 
                  src={data.flyerImage} 
                  alt={data.title || 'Event flyer'} 
                  className={styles.flyerImage}
                />
              ) : (
                <div className={styles.flyerPlaceholder}>
                  <IoImageOutline size={48} />
                  <span>No flyer image</span>
                </div>
              )}
            </div>
            
            {isEditable && onChangeBackgroundClick && (
              <Button
                variant="secondary"
                fullWidth
                leftIcon={<IoImageOutline size={18} />}
                onClick={onChangeBackgroundClick}
                className={styles.changeBackgroundBtn}
              >
                Change background
              </Button>
            )}
          </div>

          <div className={styles.rightColumn}>
            <div className={styles.titleSection}>
              {isEditable && onTitleChange ? (
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="Name your event"
                  className={styles.titleInput}
                />
              ) : (
                <h1 className={styles.titleDisplay}>
                  {data.title || 'Untitled Event'}
                </h1>
              )}
            </div>

            {isEditable && phoneSection}

            <Card className={styles.detailsCard}>
              <div 
                className={`${styles.detailsRow} ${isEditable ? styles.clickable : ''}`} 
                onClick={isEditable ? onDateTimeClick : undefined}
              >
                <span className={styles.detailIcon}>
                  <IoCalendarOutline size={18} />
                </span>
                <span className={data.dateTime ? styles.detailValue : styles.detailPlaceholder}>
                  {formatDateTime() || (isEditable ? 'Date and time' : 'No date set')}
                </span>
              </div>
              
              <div 
                className={`${styles.detailsRow} ${isEditable ? styles.clickable : ''}`} 
                onClick={isEditable ? onLocationClick : undefined}
              >
                <span className={styles.detailIcon}>
                  <IoLocationOutline size={18} />
                </span>
                <span className={data.location ? styles.detailValue : styles.detailPlaceholder}>
                  {data.location?.address || (isEditable ? 'Location' : 'No location set')}
                </span>
              </div>
              
              <div 
                className={`${styles.detailsRow} ${isEditable ? styles.clickable : ''}`} 
                onClick={isEditable ? onCostClick : undefined}
              >
                <span className={styles.detailIcon}>
                  <IoCashOutline size={18} />
                </span>
                <span className={data.costPerPerson !== null ? styles.detailValue : styles.detailPlaceholder}>
                  {formatCost() || (isEditable ? 'Cost per person' : 'Free')}
                </span>
              </div>
            </Card>

            <Card 
              className={styles.descriptionCard} 
              interactive={isEditable}
              onClick={isEditable ? onDescriptionClick : undefined}
            >
              <span className={data.description ? styles.descriptionValue : styles.descriptionPlaceholder}>
                {data.description || (isEditable ? 'Describe your event' : 'No description')}
              </span>
            </Card>

            {isEditable && showQuickAdd && (
              <div className={styles.quickAddSection}>
                <Button variant="secondary" size="sm" leftIcon={<span>+</span>}>
                  Capacity
                </Button>
                <Button variant="secondary" size="sm" leftIcon={<span>+</span>}>
                  Photo gallery
                </Button>
                <Button variant="secondary" size="sm" leftIcon={<span>+</span>}>
                  Links
                </Button>
                <button className={styles.showMoreBtn}>Show more</button>
              </div>
            )}

            {isEditable && (
              <Card className={styles.customizeCard}>
                <div className={styles.customizeContent}>
                  <div className={styles.customizeText}>
                    <h4>Customize your event your way</h4>

                  </div>
                </div>
                {onCustomizeClick && (
                  <Button
                    variant="secondary"
                    fullWidth
                    leftIcon={<IoSettingsOutline size={18} />}
                    onClick={onCustomizeClick}
                    className={styles.customizeBtn}
                  >
                    Customize
                  </Button>
                )}
              </Card>
            )}

            {data.qaSection?.enabled && (
              <Card className={styles.qaCard}>
                <div className={styles.qaHeader}>
                  <IoHelpCircleOutline size={20} />
                  <h4>Questions & Answers</h4>
                </div>
                
                {data.qaSection.items.length > 0 && (
                  <div className={styles.qaList}>
                    {data.qaSection.items.map((item) => (
                      <div key={item.id} className={styles.qaAccordion}>
                        <div 
                          className={styles.qaQuestion}
                          onClick={() => toggleQAExpand(item.id)}
                        >
                          <span className={styles.qaQuestionText}>
                            {item.question || 'Untitled question'}
                          </span>
                          <button
                            className={`${styles.qaExpandBtn} ${expandedQA.has(item.id) ? styles.expanded : ''}`}
                            type="button"
                          >
                            <IoChevronDownOutline size={18} />
                          </button>
                        </div>
                        {expandedQA.has(item.id) && (
                          <div className={styles.qaAnswer}>
                            <p>{item.answer || 'No answer provided'}</p>
                            {isEditable && onEditQA && (
                              <button 
                                className={styles.qaEditBtn}
                                onClick={() => onEditQA(item)}
                                type="button"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {isEditable && onAddQA && (
                  <Button
                    variant="secondary"
                    fullWidth
                    leftIcon={<IoAddOutline size={18} />}
                    onClick={onAddQA}
                    className={styles.addQaBtn}
                  >
                    Add Question
                  </Button>
                )}
              </Card>
            )}

            {actionButtons}
          </div>
        </div>
      </main>
    </div>
  );
};

