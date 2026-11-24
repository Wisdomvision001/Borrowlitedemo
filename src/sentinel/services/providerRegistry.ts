import { mockMonitoringProvider } from '../providers/MockMonitoringProvider';
import { MonitoringProvider } from './MonitoringProvider';

export type MonitoringProviderKey = 'mock';

/**
 * Central provider selection point for BorrowLite Sentinel.
 * Future Laravel API integration can add a 'laravel-api' provider here
 * without changing any Sentinel page or UI component.
 */
export const ACTIVE_MONITORING_PROVIDER: MonitoringProviderKey = 'mock';

export function getMonitoringProvider(): MonitoringProvider {
  switch (ACTIVE_MONITORING_PROVIDER) {
    case 'mock':
    default:
      return mockMonitoringProvider;
  }
}
