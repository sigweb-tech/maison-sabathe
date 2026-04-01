/**
 * emails/commande-notification-boucherie.tsx — Maison Sabathé
 *
 * Email de notification envoyé à la boucherie à chaque nouvelle commande click & collect.
 * Format pratique, lisible sur mobile, toutes les infos utiles en haut.
 */

import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
  Row,
  Column,
} from '@react-email/components'
import type { LigneCommandeSnapshot } from '@/lib/snapshot-commande'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface CommandeNotificationBoucherieProps {
  numero: string
  prenom: string
  nom: string
  email: string
  telephone: string
  ville: string
  commentaire: string | null
  dateRetrait: string   // ex: "lundi 31 mars 2026"
  heureRetrait: string  // ex: "15:00"
  lignes: LigneCommandeSnapshot[]
  sousTotal: number
  total: number
  dateCommande: string  // ex: "26 mars 2026 à 14:35"
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmt(v: number): string {
  return (
    v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0€'
  )
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = {
  body: {
    backgroundColor: '#f4f4f4',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',
    margin: 0,
    padding: 0,
  },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: '#ffffff',
  },
  // Bandeau alerte
  alertBand: {
    backgroundColor: '#1A1A1A',
    padding: '16px 24px',
  },
  alertTitle: {
    color: '#C4976A',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    margin: '0 0 2px 0',
  },
  alertNumero: {
    color: '#ffffff',
    fontSize: '22px',
    fontWeight: '700',
    fontFamily: 'Georgia, "Times New Roman", serif',
    margin: 0,
    letterSpacing: '0.04em',
  },
  alertDate: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: '12px',
    margin: '4px 0 0 0',
  },
  // Section principale
  mainSection: {
    padding: '24px',
  },
  // Bloc retrait (priorité max)
  retraitBlock: {
    backgroundColor: '#FFF8EE',
    border: '2px solid #C4976A',
    borderRadius: '6px',
    padding: '16px 20px',
    marginBottom: '20px',
  },
  retraitLabel: {
    color: '#C4976A',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
    margin: '0 0 8px 0',
  },
  retraitValeur: {
    color: '#1A1A1A',
    fontSize: '18px',
    fontWeight: '700',
    margin: '0 0 2px 0',
    fontFamily: 'Georgia, "Times New Roman", serif',
  },
  retraitHeure: {
    color: '#1A1A1A',
    fontSize: '15px',
    fontWeight: '600',
    margin: 0,
  },
  // Bloc client
  clientBlock: {
    backgroundColor: '#F9F5F0',
    border: '1px solid #E8E0D5',
    borderRadius: '6px',
    padding: '16px 20px',
    marginBottom: '20px',
  },
  clientTitle: {
    color: '#1A1A1A',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    margin: '0 0 10px 0',
  },
  clientLine: {
    color: '#1A1A1A',
    fontSize: '14px',
    margin: '0 0 5px 0',
  },
  clientLabel: {
    color: '#6B6560',
    fontWeight: 'normal',
    fontSize: '13px',
  },
  clientTel: {
    color: '#1A1A1A',
    fontSize: '16px',
    fontWeight: '700',
    margin: '8px 0 0 0',
  },
  // Commentaire
  commentaireBlock: {
    backgroundColor: '#FFF8F0',
    border: '1px solid #f0d9b5',
    borderRadius: '4px',
    padding: '12px 16px',
    marginBottom: '20px',
  },
  commentaireLabel: {
    color: '#9a6a30',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    margin: '0 0 4px 0',
  },
  commentaireText: {
    color: '#1A1A1A',
    fontSize: '14px',
    margin: 0,
    fontStyle: 'italic',
  },
  // Titre section
  sectionTitle: {
    color: '#1A1A1A',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
    margin: '0 0 10px 0',
  },
  // Articles
  articleRow: {
    borderBottom: '1px solid #E8E0D5',
    paddingTop: '8px',
    paddingBottom: '8px',
  },
  articleNom: {
    color: '#1A1A1A',
    fontSize: '14px',
    fontWeight: '600',
    margin: '0 0 2px 0',
  },
  articleOptions: {
    color: '#6B6560',
    fontSize: '12px',
    margin: 0,
  },
  articleQte: {
    color: '#1A1A1A',
    fontSize: '15px',
    fontWeight: '700',
    textAlign: 'right' as const,
    margin: 0,
    fontFamily: 'Georgia, "Times New Roman", serif',
  },
  articlePrix: {
    color: '#6B6560',
    fontSize: '12px',
    textAlign: 'right' as const,
    margin: '2px 0 0 0',
  },
  // Total
  totalRow: {
    borderTop: '2px solid #1A1A1A',
    paddingTop: '10px',
    marginTop: '4px',
  },
  totalLabel: {
    color: '#1A1A1A',
    fontSize: '14px',
    fontWeight: '600',
    margin: 0,
  },
  totalMontant: {
    color: '#1A1A1A',
    fontSize: '20px',
    fontWeight: '700',
    textAlign: 'right' as const,
    fontFamily: 'Georgia, "Times New Roman", serif',
    margin: 0,
  },
  totalNote: {
    color: '#6B6560',
    fontSize: '11px',
    fontStyle: 'italic',
    margin: '4px 0 0 0',
  },
  // Footer
  footer: {
    backgroundColor: '#f4f4f4',
    padding: '16px 24px',
    textAlign: 'center' as const,
  },
  footerText: {
    color: '#999',
    fontSize: '11px',
    margin: 0,
  },
  hr: {
    borderColor: '#E8E0D5',
    margin: '0',
  },
}

// ---------------------------------------------------------------------------
// Template
// ---------------------------------------------------------------------------

export default function CommandeNotificationBoucherie({
  numero,
  prenom,
  nom,
  email,
  telephone,
  ville,
  commentaire,
  dateRetrait,
  heureRetrait,
  lignes,
  sousTotal,
  total,
  dateCommande,
}: CommandeNotificationBoucherieProps) {
  const showSousTotal = sousTotal !== total

  return (
    <Html lang="fr">
      <Head />
      <Preview>
        Nouvelle commande {numero} — {prenom} {nom} · Retrait le {dateRetrait} à {heureRetrait}
      </Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>

          {/* ============================================================ */}
          {/* BANDEAU                                                       */}
          {/* ============================================================ */}
          <Section style={styles.alertBand}>
            <Text style={styles.alertTitle}>Nouvelle commande</Text>
            <Text style={styles.alertNumero}>{numero}</Text>
            <Text style={styles.alertDate}>Reçue le {dateCommande}</Text>
          </Section>

          {/* ============================================================ */}
          {/* CONTENU                                                       */}
          {/* ============================================================ */}
          <Section style={styles.mainSection}>

            {/* Retrait — info prioritaire */}
            <Section style={styles.retraitBlock}>
              <Text style={styles.retraitLabel}>Retrait prévu</Text>
              <Text style={styles.retraitValeur}>{dateRetrait}</Text>
              <Text style={styles.retraitHeure}>à {heureRetrait}</Text>
            </Section>

            {/* Client */}
            <Section style={styles.clientBlock}>
              <Text style={styles.clientTitle}>Client</Text>
              <Text style={styles.clientLine}>
                <span style={styles.clientLabel}>Nom&nbsp;: </span>
                <strong>{prenom} {nom}</strong>
              </Text>
              <Text style={styles.clientLine}>
                <span style={styles.clientLabel}>Ville&nbsp;: </span>
                {ville}
              </Text>
              <Text style={styles.clientLine}>
                <span style={styles.clientLabel}>Email&nbsp;: </span>
                {email}
              </Text>
              <Text style={styles.clientTel}>{telephone}</Text>
            </Section>

            {/* Commentaire (si présent) */}
            {commentaire && (
              <Section style={styles.commentaireBlock}>
                <Text style={styles.commentaireLabel}>Commentaire client</Text>
                <Text style={styles.commentaireText}>{commentaire}</Text>
              </Section>
            )}

            <Hr style={styles.hr} />

            {/* Articles */}
            <Section style={{ marginTop: '20px' }}>
              <Text style={styles.sectionTitle}>Articles commandés</Text>

              {lignes.map((ligne, i) => (
                <Row key={`${ligne.id}-${i}`} style={styles.articleRow}>
                  <Column>
                    <Text style={styles.articleNom}>{ligne.nom}</Text>
                    {Object.keys(ligne.options).length > 0 && (
                      <Text style={styles.articleOptions}>
                        {Object.entries(ligne.options)
                          .map(([k, v]) => `${k}\u00a0: ${v}`)
                          .join(' · ')}
                      </Text>
                    )}
                  </Column>
                  <Column style={{ width: '90px', verticalAlign: 'top' }}>
                    <Text style={styles.articleQte}>× {ligne.quantite}</Text>
                    {ligne.sousTotal != null && (
                      <Text style={styles.articlePrix}>{fmt(ligne.sousTotal)}</Text>
                    )}
                  </Column>
                </Row>
              ))}

              {/* Total */}
              <Row style={styles.totalRow}>
                <Column>
                  {showSousTotal && (
                    <Text style={{ color: '#6B6560', fontSize: '13px', margin: '0 0 4px 0' }}>
                      {"Sous-total\u00a0: "}{fmt(sousTotal)}
                    </Text>
                  )}
                  <Text style={styles.totalLabel}>Total indicatif</Text>
                  <Text style={styles.totalNote}>Prix indicatif — à confirmer au retrait</Text>
                </Column>
                <Column style={{ verticalAlign: 'bottom' }}>
                  <Text style={styles.totalMontant}>{fmt(total)}</Text>
                </Column>
              </Row>
            </Section>

          </Section>

          {/* ============================================================ */}
          {/* FOOTER                                                        */}
          {/* ============================================================ */}
          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              Maison Sabathé · Notification automatique · Ne pas répondre à cet email
            </Text>
          </Section>

        </Container>
      </Body>
    </Html>
  )
}
