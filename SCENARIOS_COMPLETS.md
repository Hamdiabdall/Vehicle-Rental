# 📋 Scénarios Complets - Système de Location de Véhicules

## Table des Matières
1. [Scénario Admin](#scénario-admin)
2. [Scénario Employé](#scénario-employé)
3. [Scénario Client](#scénario-client)

---

## 🔴 SCÉNARIO ADMIN

### Profil Admin
- **Email**: admin@vehiclerental.com
- **Mot de passe**: password123
- **Rôle**: ADMIN
- **Accès**: Complet sur tout le système

### Scénario Complet: Gestion Complète du Système

#### Étape 1: Connexion
```
URL: http://localhost:3002/login
Action: Se connecter avec les identifiants admin
Résultat: Redirection vers le dashboard admin
```

#### Étape 2: Vue d'ensemble du système
```
URL: http://localhost:3002/dashboard
Visualiser:
- Nombre total d'utilisateurs (Clients, Employés, Admins)
- Nombre total de véhicules (Disponibles, Réservés, En maintenance)
- Statistiques des réservations (En attente, Confirmées, Complétées)
- Revenus totaux
```

#### Étape 3: Gestion des Utilisateurs
```
URL: http://localhost:3002/users

A. Créer un nouvel employé:
   POST /api/users/employees
   {
     "email": "employe.nouveau@vehiclerental.com",
     "password": "Secure123!",
     "firstName": "Jean",
     "lastName": "Dupont",
     "phone": "0612345678"
   }

B. Voir tous les utilisateurs:
   GET /api/users?page=1&limit=10&role=CLIENT

C. Modifier un utilisateur:
   PATCH /api/users/{id}
   {
     "isActive": false  // Désactiver un compte
   }

D. Supprimer un utilisateur:
   DELETE /api/users/{id}
```

#### Étape 4: Gestion des Véhicules
```
URL: http://localhost:3002/admin/vehicles

A. Ajouter un nouveau véhicule:
   POST /api/vehicles
   {
     "brand": "Audi",
     "model": "A4",
     "year": 2024,
     "color": "Noir",
     "licensePlate": "FR-123-AB",
     "vin": "WAUZZZ8V9KA123456",
     "pricePerDay": 85.00,
     "fuelType": "Diesel",
     "transmission": "Automatique",
     "seats": 5,
     "description": "Berline premium avec équipements haut de gamme",
     "features": ["GPS", "Caméra de recul", "Sièges chauffants", "Bluetooth"],
     "status": "AVAILABLE"
   }

B. Modifier un véhicule:
   PATCH /api/vehicles/{id}
   {
     "pricePerDay": 80.00,
     "status": "MAINTENANCE"
   }

C. Supprimer un véhicule:
   DELETE /api/vehicles/{id}
   Note: Impossible si le véhicule a des réservations actives
```

#### Étape 5: Gestion des Réservations
```
URL: http://localhost:3002/reservations

A. Voir toutes les réservations:
   GET /api/reservations?status=PENDING

B. Créer une réservation pour un client:
   POST /api/reservations
   {
     "vehicleId": "vehicle-id-123",
     "userId": "client-id-456",
     "startDate": "2026-02-01",
     "endDate": "2026-02-05",
     "pickupLocation": "Agence Paris Centre",
     "returnLocation": "Agence Paris Centre"
   }

C. Confirmer une réservation:
   POST /api/reservations/{id}/confirm

D. Annuler une réservation:
   POST /api/reservations/{id}/cancel

E. Compléter une réservation:
   POST /api/reservations/{id}/complete
```

#### Étape 6: Gestion des Paiements
```
URL: http://localhost:3002/admin/payments

A. Voir tous les paiements:
   GET /api/payments?status=pending

B. Confirmer un paiement:
   POST /api/payments/{id}/confirm
   {
     "transactionId": "TXN-2026-001234",
     "notes": "Paiement par carte bancaire"
   }

C. Rembourser un paiement:
   POST /api/payments/{id}/refund
   Note: En cas d'annulation de réservation

D. Modifier un paiement:
   PATCH /api/payments/{id}
   {
     "status": "completed",
     "notes": "Paiement vérifié"
   }
```

#### Étape 7: Gestion des Contrats
```
URL: http://localhost:3002/admin/contracts

A. Créer un contrat:
   POST /api/contracts
   {
     "reservationId": "reservation-id-123",
     "startMileage": 45000,
     "startVehicleState": "Excellent état, aucun dommage visible",
     "depositAmount": 500.00
   }

B. Mettre à jour un contrat (retour du véhicule):
   PATCH /api/contracts/{id}
   {
     "returnMileage": 45350,
     "returnVehicleState": "Bon état, petite rayure sur le pare-chocs",
     "refundAmount": 450.00,
     "status": "CLOSED"
   }

C. Télécharger le contrat en PDF:
   GET /api/contracts/{id}/pdf
```

#### Étape 8: Gestion des Factures
```
URL: http://localhost:3002/admin/invoices

A. Créer une facture:
   POST /api/invoices
   {
     "contractId": "contract-id-123",
     "amountHT": 400.00,
     "amountTVA": 80.00,
     "amountTTC": 480.00
   }

B. Mettre à jour le statut:
   PATCH /api/invoices/{id}
   {
     "status": "PAID"
   }

C. Télécharger la facture en PDF:
   GET /api/invoices/{id}/pdf
```

#### Étape 9: Gestion de la Maintenance
```
URL: http://localhost:3002/admin/maintenance

A. Enregistrer une maintenance:
   POST /api/maintenance
   {
     "vehicleId": "vehicle-id-123",
     "date": "2026-01-15",
     "type": "Révision complète",
     "description": "Vidange, changement filtres, contrôle freins",
     "cost": 350.00,
     "status": "completed",
     "mileageAtMaintenance": 45000
   }

B. Voir l'historique de maintenance:
   GET /api/maintenance?vehicleId=vehicle-id-123

C. Mettre à jour une maintenance:
   PATCH /api/maintenance/{id}
   {
     "cost": 380.00,
     "status": "completed"
   }

D. Supprimer un enregistrement:
   DELETE /api/maintenance/{id}
```

#### Étape 10: Gestion des Assurances
```
URL: http://localhost:3002/admin/insurance

A. Ajouter une assurance:
   POST /api/insurance
   {
     "vehicleId": "vehicle-id-123",
     "type": "Tous risques",
     "policyNumber": "POL-2026-123456",
     "startDate": "2026-01-01",
     "endDate": "2027-01-01",
     "amount": 1500.00,
     "company": "Assurance Auto Plus"
   }

B. Mettre à jour une assurance:
   PATCH /api/insurance/{id}
   {
     "amount": 1600.00,
     "endDate": "2027-06-01"
   }

C. Supprimer une assurance:
   DELETE /api/insurance/{id}
```

#### Étape 11: Consultation des Statistiques
```
URL: http://localhost:3002/admin/statistics

A. Vue d'ensemble:
   GET /api/statistics/overview
   Affiche: Total utilisateurs, véhicules, réservations, revenus

B. Locations quotidiennes:
   GET /api/statistics/daily-rentals?startDate=2026-01-01&endDate=2026-01-31

C. Revenus:
   GET /api/statistics/revenue?startDate=2026-01-01&endDate=2026-12-31

D. Véhicules populaires:
   GET /api/statistics/popular-vehicles

E. Utilisation des véhicules:
   GET /api/statistics/vehicle-utilization
```

---

## 🟡 SCÉNARIO EMPLOYÉ

### Profil Employé
- **Email**: employee@vehiclerental.com
- **Mot de passe**: password123
- **Rôle**: EMPLOYEE
- **Accès**: Gestion opérationnelle (véhicules, réservations, paiements)

### Scénario Complet: Journée Type d'un Employé

#### Étape 1: Connexion
```
URL: http://localhost:3002/login
Action: Se connecter avec les identifiants employé
Résultat: Redirection vers le dashboard employé
```

#### Étape 2: Consultation du Dashboard
```
URL: http://localhost:3002/dashboard
Visualiser:
- Réservations du jour
- Véhicules disponibles
- Paiements en attente
- Tâches prioritaires
```

#### Étape 3: Traitement d'une Nouvelle Réservation

**Scénario**: Un client arrive pour récupérer son véhicule

```
A. Vérifier la réservation:
   GET /api/reservations/{id}
   
B. Vérifier le paiement:
   GET /api/payments?reservationId={id}
   
C. Si paiement non effectué, créer le paiement:
   POST /api/payments
   {
     "reservationId": "reservation-id-123",
     "method": "card",
     "amount": 400.00
   }

D. Confirmer le paiement:
   POST /api/payments/{paymentId}/confirm
   {
     "transactionId": "TXN-2026-001235",
     "notes": "Paiement par carte Visa"
   }

E. Créer le contrat de location:
   POST /api/contracts
   {
     "reservationId": "reservation-id-123",
     "startMileage": 45000,
     "startVehicleState": "Véhicule en excellent état",
     "depositAmount": 500.00
   }

F. Confirmer la réservation:
   POST /api/reservations/{id}/confirm

G. Imprimer le contrat:
   GET /api/contracts/{contractId}/pdf
```

#### Étape 4: Retour d'un Véhicule

**Scénario**: Un client revient rendre le véhicule

```
A. Récupérer la réservation:
   GET /api/reservations/{id}

B. Inspecter le véhicule et mettre à jour le contrat:
   PATCH /api/contracts/{contractId}
   {
     "returnMileage": 45350,
     "returnVehicleState": "Bon état général, petite rayure côté passager",
     "refundAmount": 450.00,
     "status": "CLOSED"
   }

C. Créer la facture:
   POST /api/invoices
   {
     "contractId": "contract-id-123",
     "amountHT": 350.00,
     "amountTVA": 70.00,
     "amountTTC": 420.00
   }

D. Compléter la réservation:
   POST /api/reservations/{id}/complete

E. Mettre à jour le statut du véhicule:
   PATCH /api/vehicles/{vehicleId}
   {
     "status": "AVAILABLE",
     "mileage": 45350
   }

F. Imprimer la facture:
   GET /api/invoices/{invoiceId}/pdf
```

#### Étape 5: Gestion des Véhicules

```
A. Ajouter un nouveau véhicule au parc:
   POST /api/vehicles
   {
     "brand": "Renault",
     "model": "Clio",
     "year": 2024,
     "color": "Blanc",
     "licensePlate": "FR-456-CD",
     "vin": "VF1RJ000123456789",
     "pricePerDay": 35.00,
     "fuelType": "Essence",
     "transmission": "Manuelle",
     "seats": 5,
     "status": "AVAILABLE"
   }

B. Mettre un véhicule en maintenance:
   PATCH /api/vehicles/{id}
   {
     "status": "MAINTENANCE"
   }

C. Enregistrer la maintenance:
   POST /api/maintenance
   {
     "vehicleId": "vehicle-id-123",
     "date": "2026-01-20",
     "type": "Changement pneus",
     "description": "Remplacement des 4 pneus",
     "cost": 400.00,
     "status": "completed",
     "mileageAtMaintenance": 45350
   }

D. Remettre le véhicule en service:
   PATCH /api/vehicles/{id}
   {
     "status": "AVAILABLE"
   }
```

#### Étape 6: Gestion des Annulations

**Scénario**: Un client souhaite annuler sa réservation

```
A. Vérifier la réservation:
   GET /api/reservations/{id}

B. Vérifier le paiement:
   GET /api/payments?reservationId={id}

C. Annuler la réservation:
   POST /api/reservations/{id}/cancel

D. Rembourser le client (si applicable):
   POST /api/payments/{paymentId}/refund

E. Libérer le véhicule:
   PATCH /api/vehicles/{vehicleId}
   {
     "status": "AVAILABLE"
   }
```

#### Étape 7: Consultation des Statistiques

```
URL: http://localhost:3002/statistics/employee

A. Vue d'ensemble:
   GET /api/statistics/overview

B. Locations du jour:
   GET /api/statistics/daily-rentals

C. Véhicules populaires:
   GET /api/statistics/popular-vehicles

D. Utilisation du parc:
   GET /api/statistics/vehicle-utilization
```

#### Étape 8: Gestion des Assurances

```
A. Vérifier les assurances expirées:
   GET /api/insurance

B. Renouveler une assurance:
   PATCH /api/insurance/{id}
   {
     "endDate": "2027-12-31",
     "amount": 1650.00
   }

C. Ajouter une assurance pour un nouveau véhicule:
   POST /api/insurance
   {
     "vehicleId": "new-vehicle-id",
     "type": "Tous risques",
     "policyNumber": "POL-2026-789012",
     "startDate": "2026-01-25",
     "endDate": "2027-01-25",
     "amount": 1400.00,
     "company": "Assurance Auto Plus"
   }
```

---

## 🟢 SCÉNARIO CLIENT

### Profil Client
- **Email**: client@example.com (à créer)
- **Mot de passe**: Client123!
- **Rôle**: CLIENT
- **Accès**: Consultation véhicules, réservations personnelles

### Scénario Complet: Location d'un Véhicule

#### Étape 1: Inscription
```
URL: http://localhost:3002/register

POST /api/auth/register
{
  "email": "marie.martin@example.com",
  "password": "SecurePass123!",
  "firstName": "Marie",
  "lastName": "Martin"
}

Résultat: Compte créé, email de vérification envoyé
```

#### Étape 2: Vérification Email
```
A. Recevoir l'email avec le code OTP (ex: 123456)

B. Vérifier l'email:
   POST /api/auth/verify-otp
   {
     "email": "marie.martin@example.com",
     "otpCode": "123456"
   }

C. Si code expiré, redemander:
   POST /api/auth/resend-otp
   {
     "email": "marie.martin@example.com"
   }
```

#### Étape 3: Connexion
```
URL: http://localhost:3002/login

POST /api/auth/login
{
  "email": "marie.martin@example.com",
  "password": "SecurePass123!"
}

Résultat: Tokens JWT reçus, redirection vers dashboard
```

#### Étape 4: Recherche de Véhicule
```
URL: http://localhost:3002/vehicles

A. Voir tous les véhicules disponibles:
   GET /api/vehicles?status=AVAILABLE&page=1&limit=9

B. Filtrer par critères:
   GET /api/vehicles?brand=Toyota&minPrice=30&maxPrice=60&status=AVAILABLE

C. Voir les détails d'un véhicule:
   GET /api/vehicles/{id}
   
D. Vérifier la disponibilité:
   GET /api/vehicles/{id}/availability?startDate=2026-02-10&endDate=2026-02-15
```

#### Étape 5: Créer une Réservation
```
URL: http://localhost:3002/reservations/new

POST /api/reservations
{
  "vehicleId": "5e3f67cb-ec54-11f0-9ee0-b48c9d91af21",
  "startDate": "2026-02-10",
  "endDate": "2026-02-15",
  "pickupLocation": "Agence Paris Centre",
  "returnLocation": "Agence Paris Centre",
  "notes": "Besoin d'un siège bébé"
}

Résultat: 
- Réservation créée avec statut PENDING
- Prix total calculé automatiquement
- Email de confirmation envoyé
```

#### Étape 6: Effectuer le Paiement
```
URL: http://localhost:3002/reservations/{id}/payment

POST /api/payments
{
  "reservationId": "reservation-id-123",
  "method": "card",
  "amount": 229.95
}

Note: Le paiement sera confirmé par l'employé lors de la récupération
```

#### Étape 7: Consulter ses Réservations
```
URL: http://localhost:3002/reservations

A. Voir toutes ses réservations:
   GET /api/reservations
   
B. Filtrer par statut:
   GET /api/reservations?status=CONFIRMED

C. Voir les détails d'une réservation:
   GET /api/reservations/{id}
```

#### Étape 8: Modifier une Réservation
```
Avant confirmation par l'employé:

PATCH /api/reservations/{id}
{
  "endDate": "2026-02-16",
  "notes": "Extension d'un jour"
}

Note: Modification possible uniquement si statut = PENDING
```

#### Étape 9: Annuler une Réservation
```
Si besoin d'annuler:

POST /api/reservations/{id}/cancel

Résultat:
- Réservation annulée
- Remboursement traité selon les conditions
- Email de confirmation d'annulation
```

#### Étape 10: Récupération du Véhicule

**Au comptoir de l'agence:**

```
1. L'employé vérifie l'identité et la réservation
2. Le client signe le contrat (généré par l'employé)
3. L'employé confirme la réservation:
   POST /api/reservations/{id}/confirm
4. Le client reçoit les clés et le contrat
```

#### Étape 11: Pendant la Location

```
A. Consulter les détails de la réservation active:
   GET /api/reservations/{id}

B. Voir les informations du véhicule:
   GET /api/vehicles/{vehicleId}

C. Contacter l'agence si problème (numéro dans le contrat)
```

#### Étape 12: Retour du Véhicule

**Au comptoir de l'agence:**

```
1. L'employé inspecte le véhicule
2. L'employé complète la réservation:
   POST /api/reservations/{id}/complete
3. Le client reçoit la facture finale
4. Restitution de la caution (si applicable)
```

#### Étape 13: Consultation de l'Historique
```
URL: http://localhost:3002/dashboard

A. Voir toutes les locations passées:
   GET /api/reservations?status=COMPLETED

B. Télécharger une facture:
   GET /api/invoices/{id}/pdf

C. Voir ses statistiques personnelles:
   GET /api/statistics/my-stats
   
   Affiche:
   - Nombre total de locations
   - Montant total dépensé
   - Véhicule le plus loué
   - Durée moyenne de location
```

#### Étape 14: Consulter son Profil
```
URL: http://localhost:3002/profile

A. Voir ses informations:
   GET /api/auth/profile

B. Modifier ses informations:
   PATCH /api/users/{id}
   {
     "phone": "0612345678",
     "firstName": "Marie-Claire"
   }
```

---

## 📊 COMPARAISON DES ACCÈS

| Fonctionnalité | Admin | Employé | Client |
|----------------|-------|---------|--------|
| **Gestion Utilisateurs** |
| Créer utilisateur | ✅ | ❌ | ❌ |
| Créer employé | ✅ | ❌ | ❌ |
| Modifier utilisateur | ✅ | ❌ | Soi-même |
| Supprimer utilisateur | ✅ | ❌ | ❌ |
| **Gestion Véhicules** |
| Voir véhicules | ✅ | ✅ | ✅ |
| Ajouter véhicule | ✅ | ✅ | ❌ |
| Modifier véhicule | ✅ | ✅ | ❌ |
| Supprimer véhicule | ✅ | ✅ | ❌ |
| **Gestion Réservations** |
| Voir toutes réservations | ✅ | ✅ | Siennes |
| Créer réservation | ✅ | ✅ | ✅ |
| Modifier réservation | ✅ | ✅ | Siennes |
| Confirmer réservation | ✅ | ✅ | ❌ |
| Annuler réservation | ✅ | ✅ | Siennes |
| Compléter réservation | ✅ | ✅ | ❌ |
| **Gestion Paiements** |
| Voir tous paiements | ✅ | ✅ | Siens |
| Créer paiement | ✅ | ✅ | ✅ |
| Confirmer paiement | ✅ | ✅ | ❌ |
| Rembourser | ✅ | ✅ | ❌ |
| **Contrats & Factures** |
| Créer contrat | ✅ | ✅ | ❌ |
| Modifier contrat | ✅ | ✅ | ❌ |
| Télécharger PDF | ✅ | ✅ | Siens |
| Créer facture | ✅ | ✅ | ❌ |
| **Maintenance** |
| Enregistrer maintenance | ✅ | ✅ | ❌ |
| Voir maintenance | ✅ | ✅ | ❌ |
| Supprimer maintenance | ✅ | ❌ | ❌ |
| **Assurance** |
| Gérer assurances | ✅ | ✅ | ❌ |
| **Statistiques** |
| Vue d'ensemble | ✅ | ✅ | ❌ |
| Revenus | ✅ | ❌ | ❌ |
| Statistiques perso | ❌ | ❌ | ✅ |

---

## 🎯 SCÉNARIOS DE TEST PRATIQUES

### Scénario 1: Location Complète (Bout en Bout)

**Acteurs**: Client + Employé

```
1. CLIENT - Inscription et vérification email
2. CLIENT - Recherche d'un véhicule pour 5 jours
3. CLIENT - Création de la réservation
4. CLIENT - Paiement en ligne
5. EMPLOYÉ - Vérification de la réservation
6. EMPLOYÉ - Confirmation du paiement
7. EMPLOYÉ - Création du contrat
8. EMPLOYÉ - Confirmation de la réservation
9. CLIENT - Récupération du véhicule
10. [5 jours plus tard]
11. CLIENT - Retour du véhicule
12. EMPLOYÉ - Inspection du véhicule
13. EMPLOYÉ - Mise à jour du contrat
14. EMPLOYÉ - Création de la facture
15. EMPLOYÉ - Complétion de la réservation
16. CLIENT - Réception de la facture par email
```

### Scénario 2: Annulation avec Remboursement

**Acteurs**: Client + Employé

```
1. CLIENT - Création d'une réservation
2. CLIENT - Paiement effectué
3. CLIENT - Demande d'annulation (2 jours avant)
4. EMPLOYÉ - Vérification de la demande
5. EMPLOYÉ - Annulation de la réservation
6. EMPLOYÉ - Traitement du remboursement
7. CLIENT - Réception du remboursement
```

### Scénario 3: Maintenance Programmée

**Acteurs**: Admin + Employé

```
1. EMPLOYÉ - Détection d'un problème sur véhicule
2. EMPLOYÉ - Mise du véhicule en statut MAINTENANCE
3. EMPLOYÉ - Enregistrement de la maintenance
4. ADMIN - Validation des coûts
5. EMPLOYÉ - Complétion de la maintenance
6. EMPLOYÉ - Remise en service du véhicule
```

### Scénario 4: Gestion d'un Incident

**Acteurs**: Client + Employé + Admin

```
1. CLIENT - Signale un dommage pendant la location
2. EMPLOYÉ - Enregistre l'incident
3. EMPLOYÉ - Évalue les dégâts au retour
4. EMPLOYÉ - Ajuste le montant de la caution
5. ADMIN - Valide les frais supplémentaires
6. EMPLOYÉ - Génère la facture finale
7. CLIENT - Reçoit la facture avec détails
```

---

## 🔄 FLUX DE DONNÉES TYPIQUES

### Flux 1: Nouvelle Réservation
```
Client → Frontend → Backend API → Database
  ↓
Email Service (OTP)
  ↓
Client vérifie email
  ↓
Réservation créée (PENDING)
  ↓
Employé confirme → Réservation (CONFIRMED)
  ↓
Contrat généré → PDF
  ↓
Location active
```

### Flux 2: Paiement
```
Client crée paiement (pending)
  ↓
Employé vérifie
  ↓
Employé confirme avec transactionId
  ↓
Paiement (completed)
  ↓
Email confirmation
```

### Flux 3: Retour Véhicule
```
Employé inspecte véhicule
  ↓
Met à jour contrat (returnMileage, state)
  ↓
Crée facture
  ↓
Complète réservation
  ↓
Véhicule → AVAILABLE
  ↓
Client reçoit facture PDF
```

---

## 📝 NOTES IMPORTANTES

### Pour l'Admin
- Peut tout faire dans le système
- Responsable de la création des employés
- Seul à pouvoir supprimer des utilisateurs
- Accès aux statistiques de revenus
- Peut supprimer des enregistrements de maintenance

### Pour l'Employé
- Gère les opérations quotidiennes
- Confirme les réservations et paiements
- Crée les contrats et factures
- Gère la maintenance des véhicules
- Ne peut pas supprimer d'utilisateurs
- Ne peut pas voir les statistiques de revenus détaillées

### Pour le Client
- Peut s'inscrire et gérer son profil
- Recherche et réserve des véhicules
- Voit uniquement ses propres réservations
- Peut annuler ses réservations (selon conditions)
- Accès à ses statistiques personnelles
- Télécharge ses propres factures

---

## 🚀 COMMANDES CURL POUR TESTER

### Test Admin
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vehiclerental.com","password":"password123"}' \
  | jq -r '.accessToken')

# Créer un employé
curl -X POST http://localhost:3001/api/users/employees \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email":"nouvel.employe@test.com",
    "password":"Test123!",
    "firstName":"Nouveau",
    "lastName":"Employé",
    "phone":"0612345678"
  }'
```

### Test Employé
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"employee@vehiclerental.com","password":"password123"}' \
  | jq -r '.accessToken')

# Voir les réservations
curl -X GET http://localhost:3001/api/reservations \
  -H "Authorization: Bearer $TOKEN"
```

### Test Client
```bash
# Inscription
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"nouveau.client@test.com",
    "password":"Test123!",
    "firstName":"Nouveau",
    "lastName":"Client"
  }'

# Voir les véhicules (public)
curl -X GET http://localhost:3001/api/vehicles?status=AVAILABLE
```

---

**Document créé le**: 8 Janvier 2026  
**Version**: 1.0  
**Système**: Vehicle Rental Management System
