import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadChildren: () => import('./features/home/home.module').then(m => m.HomeModule)
  },
  {
    path: 'angular',
    loadChildren: () => import('./features/angular-page/angular-page.module').then(m => m.AngularPageModule)
  },
  {
    path: 'react',
    loadChildren: () => import('./features/react-wrapper/react-wrapper.module').then(m => m.ReactWrapperModule)
  },
  {
    path: '**',
    redirectTo: '/home'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
