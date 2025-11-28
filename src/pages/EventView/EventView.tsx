import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';
import { Header } from '../../components/layout';
import { Button } from '../../components/common';
import { EventDisplay, type EventDisplayData } from '../../components/event';
import { getEventById } from '../../services/firebase/firestore';
import type { EventData } from '../../types/event';
import styles from './EventView.module.css';

export const EventView: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEvent = async () => {
      if (!eventId) {
        setError('No event ID provided');
        setIsLoading(false);
        return;
      }

      try {
        const eventData = await getEventById(eventId);
        
        if (!eventData) {
          setError('Event not found');
          setIsLoading(false);
          return;
        }

        if (!eventData.isLive) {
          setError('This event is not yet live');
          setIsLoading(false);
          return;
        }

        setEvent(eventData);
      } catch (err) {
        console.error('Failed to load event:', err);
        setError('Failed to load event');
      } finally {
        setIsLoading(false);
      }
    };

    loadEvent();
  }, [eventId]);

  if (isLoading) {
    return (
      <div className={styles.loadingPage}>
        <Header />
        <div className={styles.loadingContent}>
          <div className={styles.spinner} />
          <p>Loading event...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className={styles.errorPage}>
        <Header />
        <div className={styles.errorContent}>
          <h2>😔 {error || 'Event not found'}</h2>
          <p>The event you're looking for doesn't exist or isn't available.</p>
          <Button
            variant="primary"
            leftIcon={<IoArrowBack size={18} />}
            onClick={() => navigate('/')}
          >
            Create your own event
          </Button>
        </div>
      </div>
    );
  }

  const displayData: EventDisplayData = {
    title: event.title,
    flyerImage: event.flyerImage,
    backgroundImage: event.backgroundImage,
    dateTime: event.dateTime,
    location: event.location,
    costPerPerson: event.costPerPerson,
    description: event.description,
    customModules: event.customModules,
    qaSection: event.qaSection,
  };

  const wrapperStyle = event.backgroundImage
    ? {
        backgroundImage: `url(${event.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    : {};

  return (
    <div 
      className={`${styles.wrapper} ${event.backgroundImage ? styles.hasBackground : ''}`} 
      style={wrapperStyle}
    >
      {event.backgroundImage && <div className={styles.bgOverlay} />}
      <Header />

      <EventDisplay
        data={displayData}
        mode="view"
      />
    </div>
  );
};

