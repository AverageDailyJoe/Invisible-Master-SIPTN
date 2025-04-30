import Sample from "../models/SampleModel.js";

const calculateSchedule = (lastScheduledSample) => {
  // Business hours configuration
  const businessHours = [7, 8, 9, 10, 11, 13, 14, 15, 16]; // 7AM to 4PM (skip 12)
  const maxSamplesPerHour = 125;

  // Get current date/time or use last scheduled sample's date
  let scheduleDate = lastScheduledSample 
    ? new Date(lastScheduledSample.scheduledAt) 
    : new Date();

  // Function to check if a date is weekend
  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  };

  // Function to add business days (skips weekends)
  const addBusinessDays = (date, days) => {
    const result = new Date(date);
    let daysAdded = 0;
    
    while (daysAdded < days) {
      result.setDate(result.getDate() + 1);
      if (!isWeekend(result)) {
        daysAdded++;
      }
    }
    return result;
  };

  // Calculate next available slot
  const calculateNextSlot = () => {
    // If no last scheduled sample, start with current date + 2 business days
    if (!lastScheduledSample) {
      const startDate = addBusinessDays(new Date(), 2);
      startDate.setHours(businessHours[0], 0, 0, 0);
      return startDate;
    }

    // Get current hour index
    const currentHour = scheduleDate.getHours();
    let hourIndex = businessHours.indexOf(currentHour);

    // If current hour not in business hours, start from first hour next day
    if (hourIndex === -1) {
      const nextDay = addBusinessDays(scheduleDate, 1);
      nextDay.setHours(businessHours[0], 0, 0, 0);
      return nextDay;
    }

    // Check if current hour has capacity
    const samplesInCurrentHour = lastScheduledSample?.hourCount || 0;
    if (samplesInCurrentHour < maxSamplesPerHour - 1) {
      // Same hour, increment count
      return scheduleDate;
    }

    // Move to next hour
    hourIndex++;
    
    if (hourIndex < businessHours.length) {
      // Next hour in same day
      scheduleDate.setHours(businessHours[hourIndex], 0, 0, 0);
      return scheduleDate;
    } else {
      // Move to next business day (minimum +2 business days from now)
      const now = new Date();
      const minDate = addBusinessDays(now, 2);
      
      let nextAvailableDate = addBusinessDays(scheduleDate, 1);
      nextAvailableDate.setHours(businessHours[0], 0, 0, 0);
      
      // Ensure we don't schedule before the minimum date (+2 business days from now)
      if (nextAvailableDate < minDate) {
        nextAvailableDate = new Date(minDate);
        nextAvailableDate.setHours(businessHours[0], 0, 0, 0);
      }
      
      return nextAvailableDate;
    }
  };

  return calculateNextSlot();
};

export default calculateSchedule;