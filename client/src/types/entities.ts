// ===================== Entity Types =====================

export type UserRole = 'representative' | 'worker' | 'volunteer';
export type HealthStatus = 'STABLE' | 'CRITICAL' | 'NEED_MEDS' | 'RECOVERING';

export interface User {
    _id: string;
    name: string;
    surname: string;
    cin: string;
    role: UserRole;
    tent?: string | Tent;
    // Volunteer-specific (per spec: nationalité, âge, métier)
    nationality?: string;
    age?: number;
    métier?: string;
    association?: Association | string;
}

export interface Refugee {
    _id: string;
    name: string;
    surname: string;
    age: number;
    nationality: string;
    status: HealthStatus;
    tent?: Tent | string;
}

export interface Tent {
    _id: string;
    number: string;
    capacity: number;
    worker?: User | string;
    currentOccupancy?: number;
}

export interface Team {
    _id: string;
    number: string;
    worker?: User | string;
    volunteers?: User[];
    service?: Service | string;
    // Computed: total members = 1 worker + volunteers.length
    memberCount?: number;
}

export interface Association {
    _id: string;
    name: string;
    headquarters: string;
    domain: string;
    zone: string;
    volunteers?: User[];
}

export interface Need {
    _id: string;
    nomBesoin: string;
    typeBesoin: string;
    gravity: number;
    refugee: Refugee | string;
    feasibility: boolean;
}

export interface Resource {
    _id: string;
    resourceId: string;
    type: string;
    quantity: number;
    location: string;
    isDonation: boolean;
}

export interface Service {
    _id: string;
    name: string;
    type: string;
    resources?: Resource[];
}

// ===================== Auth Types =====================

export interface LoginDto {
    cin: string;
    password: string;
}

export interface RegisterDto {
    name: string;
    surname: string;
    cin: string;
    password: string;
    role: UserRole;
    // Volunteer extras
    nationality?: string;
    age?: number;
    métier?: string;
    association?: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}
