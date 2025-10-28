import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { StateService } from './state/state.service';
import { eventBus, EventTypes } from '@mfe/shared';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Angular Host - MFE Architecture';

  constructor(
    private router: Router,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.setupRouteTracking();
    this.logInitialization();
  }

  /**
   * Track route changes and notify React
   */
  private setupRouteTracking(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        eventBus.dispatch(EventTypes.ROUTE_CHANGED, {
          path: event.url,
          source: 'angular',
          params: {},
          timestamp: Date.now()
        }, 'angular');
      });
  }

  /**
   * Log initialization
   */
  private logInitialization(): void {
    console.log('🅰️ Angular Host initialized');
    console.log('📦 State Bridge active');
    console.log('🔄 Event Bus active');
    console.log('🎯 Ready to load React MFE');
  }
}
