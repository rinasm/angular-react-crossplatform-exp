import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  architectureFeatures = [
    {
      icon: '🔗',
      title: 'Module Federation',
      description: 'Runtime integration using Webpack 5 Module Federation'
    },
    {
      icon: '🔄',
      title: 'State Synchronization',
      description: 'Bidirectional sync between RxJS (Angular) and RTK (React)'
    },
    {
      icon: '📡',
      title: 'Event Bus',
      description: 'Loosely coupled communication via custom event system'
    },
    {
      icon: '🛣️',
      title: 'Independent Routing',
      description: 'Angular Router + React Router working together'
    }
  ];

  dataPatterns = [
    {
      title: '1. Custom Events',
      description: 'Browser-based event system for loose coupling',
      example: 'eventBus.dispatch(\'user-updated\', userData)'
    },
    {
      title: '2. RxJS-RTK Bridge',
      description: 'Automatic state synchronization via shared subjects',
      example: 'stateBridge.updateFromAngular(\'user\', user)'
    },
    {
      title: '3. Props/Inputs',
      description: 'Direct data passing through component boundaries',
      example: '<react-component [data]="data$ | async">'
    }
  ];
}
