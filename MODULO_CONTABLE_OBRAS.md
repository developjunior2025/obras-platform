# Módulo contable de gestión de obras

Guía de integración en proyecto existente **React + NestJS**

---

## Estructura de carpetas propuesta

```
proyecto/
├── frontend/                          # React (existente)
│   └── src/
│       └── modules/
│           └── obras-contable/
│               ├── components/
│               │   ├── ingresos/
│               │   │   ├── ValuacionForm.tsx
│               │   │   ├── CobrosList.tsx
│               │   │   └── FacturacionTable.tsx
│               │   ├── egresos/
│               │   │   ├── OrdenCompraForm.tsx
│               │   │   ├── GastosTable.tsx
│               │   │   └── NominaResumen.tsx
│               │   ├── tesoreria/
│               │   │   ├── ConciliacionBancaria.tsx
│               │   │   └── FlujoCajaChart.tsx
│               │   ├── presupuesto/
│               │   │   ├── PresupuestoTree.tsx
│               │   │   └── DesviacionTable.tsx
│               │   └── dashboard/
│               │       ├── KpiCards.tsx
│               │       └── ResumenObra.tsx
│               ├── hooks/
│               │   ├── useIngresos.ts
│               │   ├── useEgresos.ts
│               │   ├── usePresupuesto.ts
│               │   └── useTesoreria.ts
│               ├── services/
│               │   └── contable.api.ts    # llamadas axios/fetch al backend
│               ├── store/
│               │   └── contable.slice.ts  # Redux / Zustand
│               ├── types/
│               │   └── contable.types.ts
│               └── routes/
│                   └── ContableRouter.tsx
│
└── backend/                           # NestJS (existente)
    └── src/
        └── modules/
            └── obras-contable/
                ├── obras-contable.module.ts
                ├── controllers/
                │   ├── ingresos.controller.ts
                │   ├── egresos.controller.ts
                │   ├── tesoreria.controller.ts
                │   ├── presupuesto.controller.ts
                │   └── reportes.controller.ts
                ├── services/
                │   ├── ingresos.service.ts
                │   ├── egresos.service.ts
                │   ├── tesoreria.service.ts
                │   ├── presupuesto.service.ts
                │   └── reportes.service.ts
                ├── entities/
                │   ├── obra.entity.ts
                │   ├── ingreso.entity.ts
                │   ├── egreso.entity.ts
                │   ├── movimiento-caja.entity.ts
                │   ├── partida-presupuesto.entity.ts
                │   └── subcontrato.entity.ts
                ├── dto/
                │   ├── create-ingreso.dto.ts
                │   ├── create-egreso.dto.ts
                │   ├── filtro-reporte.dto.ts
                │   └── presupuesto.dto.ts
                ├── guards/
                │   └── roles-obra.guard.ts
                └── migrations/
                    └── 001_create_obras_contable.ts
```

---

## Backend — NestJS

### 1. Registro del módulo

```typescript
// obras-contable.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Obra } from './entities/obra.entity';
import { Ingreso } from './entities/ingreso.entity';
import { Egreso } from './entities/egreso.entity';
import { MovimientoCaja } from './entities/movimiento-caja.entity';
import { PartidaPresupuesto } from './entities/partida-presupuesto.entity';
import { IngresosController } from './controllers/ingresos.controller';
import { EgresosController } from './controllers/egresos.controller';
import { TesoreriaController } from './controllers/tesoreria.controller';
import { PresupuestoController } from './controllers/presupuesto.controller';
import { ReportesController } from './controllers/reportes.controller';
import { IngresosService } from './services/ingresos.service';
import { EgresosService } from './services/egresos.service';
import { TesoreriaService } from './services/tesoreria.service';
import { PresupuestoService } from './services/presupuesto.service';
import { ReportesService } from './services/reportes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Obra,
      Ingreso,
      Egreso,
      MovimientoCaja,
      PartidaPresupuesto,
    ]),
  ],
  controllers: [
    IngresosController,
    EgresosController,
    TesoreriaController,
    PresupuestoController,
    ReportesController,
  ],
  providers: [
    IngresosService,
    EgresosService,
    TesoreriaService,
    PresupuestoService,
    ReportesService,
  ],
  exports: [IngresosService, EgresosService, ReportesService],
})
export class ObrasContableModule {}
```

> Registrarlo en `AppModule` dentro de `imports: [ObrasContableModule]`.

---

### 2. Entidades principales (TypeORM)

```typescript
// entities/obra.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Ingreso } from './ingreso.entity';
import { Egreso } from './egreso.entity';

@Entity('obras')
export class Obra {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  codigo: string;

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  presupuestoTotal: number;

  @Column({ default: 'activa' })
  estado: string; // activa | pausada | finalizada

  @Column({ type: 'date', nullable: true })
  fechaInicio: Date;

  @Column({ type: 'date', nullable: true })
  fechaFinEstimada: Date;

  @OneToMany(() => Ingreso, (i) => i.obra)
  ingresos: Ingreso[];

  @OneToMany(() => Egreso, (e) => e.obra)
  egresos: Egreso[];
}
```

```typescript
// entities/ingreso.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Obra } from './obra.entity';

@Entity('ingresos')
export class Ingreso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Obra, (o) => o.ingresos)
  obra: Obra;

  @Column()
  tipo: string; // anticipo | valuacion | cobro | ajuste

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  monto: number;

  @Column({ nullable: true })
  numeroComprobante: string;

  @Column({ nullable: true })
  descripcion: string;

  @Column({ type: 'date' })
  fecha: Date;

  @CreateDateColumn()
  creadoEn: Date;
}
```

```typescript
// entities/egreso.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Obra } from './obra.entity';

@Entity('egresos')
export class Egreso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Obra, (o) => o.egresos)
  obra: Obra;

  @Column()
  categoria: string; // material | mano_de_obra | subcontrato | equipo | gasto_general

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  monto: number;

  @Column({ nullable: true })
  proveedor: string;

  @Column({ nullable: true })
  numeroFactura: string;

  @Column({ nullable: true })
  descripcion: string;

  @Column({ default: false })
  pagado: boolean;

  @Column({ type: 'date' })
  fecha: Date;

  @CreateDateColumn()
  creadoEn: Date;
}
```

---

### 3. Ejemplo de servicio y controller

```typescript
// services/egresos.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Egreso } from '../entities/egreso.entity';
import { CreateEgresoDto } from '../dto/create-egreso.dto';

@Injectable()
export class EgresosService {
  constructor(
    @InjectRepository(Egreso)
    private readonly egresoRepo: Repository<Egreso>,
  ) {}

  async crear(dto: CreateEgresoDto): Promise<Egreso> {
    const egreso = this.egresoRepo.create(dto);
    return this.egresoRepo.save(egreso);
  }

  async listarPorObra(obraId: string): Promise<Egreso[]> {
    return this.egresoRepo.find({
      where: { obra: { id: obraId } },
      order: { fecha: 'DESC' },
    });
  }

  async totalPorCategoria(obraId: string) {
    return this.egresoRepo
      .createQueryBuilder('e')
      .select('e.categoria', 'categoria')
      .addSelect('SUM(e.monto)', 'total')
      .where('e.obraId = :obraId', { obraId })
      .groupBy('e.categoria')
      .getRawMany();
  }

  async listarPorPeriodo(obraId: string, desde: Date, hasta: Date) {
    return this.egresoRepo.find({
      where: { obra: { id: obraId }, fecha: Between(desde, hasta) },
      order: { fecha: 'ASC' },
    });
  }
}
```

```typescript
// controllers/egresos.controller.ts
import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { EgresosService } from '../services/egresos.service';
import { CreateEgresoDto } from '../dto/create-egreso.dto';

@Controller('obras/:obraId/egresos')
export class EgresosController {
  constructor(private readonly egresosService: EgresosService) {}

  @Post()
  crear(@Param('obraId') obraId: string, @Body() dto: CreateEgresoDto) {
    return this.egresosService.crear({ ...dto, obra: { id: obraId } as any });
  }

  @Get()
  listar(@Param('obraId') obraId: string) {
    return this.egresosService.listarPorObra(obraId);
  }

  @Get('por-categoria')
  porCategoria(@Param('obraId') obraId: string) {
    return this.egresosService.totalPorCategoria(obraId);
  }

  @Get('periodo')
  porPeriodo(
    @Param('obraId') obraId: string,
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
  ) {
    return this.egresosService.listarPorPeriodo(
      obraId,
      new Date(desde),
      new Date(hasta),
    );
  }
}
```

---

### 4. DTO de ejemplo

```typescript
// dto/create-egreso.dto.ts
import { IsString, IsNumber, IsDateString, IsOptional, IsBoolean } from 'class-validator';

export class CreateEgresoDto {
  @IsString()
  categoria: string;

  @IsNumber()
  monto: number;

  @IsDateString()
  fecha: string;

  @IsOptional()
  @IsString()
  proveedor?: string;

  @IsOptional()
  @IsString()
  numeroFactura?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  pagado?: boolean;
}
```

---

### 5. Endpoints REST sugeridos

| Método | URL | Descripción |
|--------|-----|-------------|
| `GET` | `/obras` | Listar todas las obras |
| `POST` | `/obras` | Crear nueva obra |
| `GET` | `/obras/:id/ingresos` | Ingresos de una obra |
| `POST` | `/obras/:id/ingresos` | Registrar ingreso |
| `GET` | `/obras/:id/egresos` | Egresos de una obra |
| `POST` | `/obras/:id/egresos` | Registrar egreso |
| `GET` | `/obras/:id/egresos/por-categoria` | Totales por categoría |
| `GET` | `/obras/:id/tesoreria/flujo-caja` | Flujo de caja del período |
| `GET` | `/obras/:id/presupuesto` | Presupuesto vs. real |
| `GET` | `/obras/:id/reportes/balance` | Balance ingreso/egreso |
| `GET` | `/obras/:id/reportes/periodo` | Movimientos por período |

---

## Frontend — React

### 1. Tipos compartidos

```typescript
// types/contable.types.ts
export type CategoriaEgreso =
  | 'material'
  | 'mano_de_obra'
  | 'subcontrato'
  | 'equipo'
  | 'gasto_general';

export type TipoIngreso =
  | 'anticipo'
  | 'valuacion'
  | 'cobro'
  | 'ajuste';

export interface Obra {
  id: string;
  nombre: string;
  codigo?: string;
  presupuestoTotal: number;
  estado: 'activa' | 'pausada' | 'finalizada';
}

export interface Ingreso {
  id: string;
  obraId: string;
  tipo: TipoIngreso;
  monto: number;
  fecha: string;
  descripcion?: string;
  numeroComprobante?: string;
}

export interface Egreso {
  id: string;
  obraId: string;
  categoria: CategoriaEgreso;
  monto: number;
  fecha: string;
  proveedor?: string;
  numeroFactura?: string;
  pagado: boolean;
}
```

---

### 2. Capa de API

```typescript
// services/contable.api.ts
import axios from 'axios';
import type { Ingreso, Egreso } from '../types/contable.types';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

export const ContableApi = {
  // Ingresos
  getIngresos: (obraId: string) =>
    api.get<Ingreso[]>(`/obras/${obraId}/ingresos`).then((r) => r.data),

  createIngreso: (obraId: string, data: Partial<Ingreso>) =>
    api.post<Ingreso>(`/obras/${obraId}/ingresos`, data).then((r) => r.data),

  // Egresos
  getEgresos: (obraId: string) =>
    api.get<Egreso[]>(`/obras/${obraId}/egresos`).then((r) => r.data),

  createEgreso: (obraId: string, data: Partial<Egreso>) =>
    api.post<Egreso>(`/obras/${obraId}/egresos`, data).then((r) => r.data),

  getEgresosPorCategoria: (obraId: string) =>
    api.get(`/obras/${obraId}/egresos/por-categoria`).then((r) => r.data),

  // Reportes
  getBalance: (obraId: string) =>
    api.get(`/obras/${obraId}/reportes/balance`).then((r) => r.data),

  getFlujoCaja: (obraId: string, desde: string, hasta: string) =>
    api
      .get(`/obras/${obraId}/tesoreria/flujo-caja`, {
        params: { desde, hasta },
      })
      .then((r) => r.data),
};
```

---

### 3. Custom hook de ejemplo

```typescript
// hooks/useEgresos.ts
import { useState, useEffect } from 'react';
import { ContableApi } from '../services/contable.api';
import type { Egreso } from '../types/contable.types';

export function useEgresos(obraId: string) {
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!obraId) return;
    setLoading(true);
    ContableApi.getEgresos(obraId)
      .then(setEgresos)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [obraId]);

  const agregarEgreso = async (data: Partial<Egreso>) => {
    const nuevo = await ContableApi.createEgreso(obraId, data);
    setEgresos((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  const totalEgresos = egresos.reduce((acc, e) => acc + Number(e.monto), 0);

  return { egresos, loading, error, agregarEgreso, totalEgresos };
}
```

---

### 4. Rutas del módulo

```tsx
// routes/ContableRouter.tsx
import { Routes, Route } from 'react-router-dom';
import { Dashboard } from '../components/dashboard/ResumenObra';
import { IngresosPage } from '../pages/IngresosPage';
import { EgresosPage } from '../pages/EgresosPage';
import { PresupuestoPage } from '../pages/PresupuestoPage';
import { TesoreriaPage } from '../pages/TesoreriaPage';
import { ReportesPage } from '../pages/ReportesPage';

export function ContableRouter() {
  return (
    <Routes>
      <Route path="obras/:obraId/contable" element={<Dashboard />} />
      <Route path="obras/:obraId/contable/ingresos" element={<IngresosPage />} />
      <Route path="obras/:obraId/contable/egresos" element={<EgresosPage />} />
      <Route path="obras/:obraId/contable/presupuesto" element={<PresupuestoPage />} />
      <Route path="obras/:obraId/contable/tesoreria" element={<TesoreriaPage />} />
      <Route path="obras/:obraId/contable/reportes" element={<ReportesPage />} />
    </Routes>
  );
}
```

---

## Base de datos — migraciones

```typescript
// migrations/001_create_obras_contable.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateObrasContable001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE obras (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nombre VARCHAR(255) NOT NULL,
        codigo VARCHAR(50),
        presupuesto_total DECIMAL(14,2) DEFAULT 0,
        estado VARCHAR(20) DEFAULT 'activa',
        fecha_inicio DATE,
        fecha_fin_estimada DATE,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE ingresos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        obra_id UUID REFERENCES obras(id) ON DELETE CASCADE,
        tipo VARCHAR(50) NOT NULL,
        monto DECIMAL(14,2) NOT NULL,
        numero_comprobante VARCHAR(100),
        descripcion TEXT,
        fecha DATE NOT NULL,
        creado_en TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE egresos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        obra_id UUID REFERENCES obras(id) ON DELETE CASCADE,
        categoria VARCHAR(50) NOT NULL,
        monto DECIMAL(14,2) NOT NULL,
        proveedor VARCHAR(255),
        numero_factura VARCHAR(100),
        descripcion TEXT,
        pagado BOOLEAN DEFAULT FALSE,
        fecha DATE NOT NULL,
        creado_en TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX idx_ingresos_obra ON ingresos(obra_id);
      CREATE INDEX idx_egresos_obra ON egresos(obra_id);
      CREATE INDEX idx_egresos_categoria ON egresos(categoria);
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS egresos;
      DROP TABLE IF EXISTS ingresos;
      DROP TABLE IF EXISTS obras;
    `);
  }
}
```

---

## Checklist de integración

- [ ] Crear carpeta `obras-contable/` en backend dentro de `src/modules/`
- [ ] Crear carpeta `obras-contable/` en frontend dentro de `src/modules/`
- [ ] Registrar `ObrasContableModule` en `AppModule`
- [ ] Agregar `ContableRouter` dentro del router principal de React
- [ ] Correr migración: `npm run migration:run`
- [ ] Configurar variable de entorno `VITE_API_URL` en frontend
- [ ] Agregar guard de autenticación a los controllers si el proyecto usa JWT
- [ ] Agregar enlace al módulo en el menú de navegación existente

---

## Dependencias adicionales necesarias

```bash
# Backend
npm install class-validator class-transformer

# Frontend (si no están instaladas)
npm install axios react-router-dom
npm install recharts          # para gráficos de flujo de caja / KPIs
npm install react-hook-form   # para formularios de ingreso/egreso
```

---

*Generado para integración en proyecto React + NestJS existente.*
