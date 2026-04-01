/**
 * emails/commande-confirmation-client.tsx — Maison Sabathé
 *
 * Email de confirmation envoyé au client après soumission d'une commande click & collect.
 * Sobre, rassurant, hiérarchie claire.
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

export interface CommandeConfirmationClientProps {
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
    backgroundColor: '#F9F5F0',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',
    margin: 0,
    padding: 0,
  },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: '#ffffff',
  },
  // En-tête
  header: {
    backgroundColor: '#1A1A1A',
    padding: '28px 32px',
    textAlign: 'center' as const,
  },
  headerBrand: {
    color: '#C4976A',
    fontSize: '22px',
    fontWeight: '700',
    margin: 0,
    letterSpacing: '0.04em',
    fontFamily: 'Georgia, "Times New Roman", serif',
  },
  headerTagline: {
    color: '#ffffff',
    fontSize: '12px',
    margin: '4px 0 0 0',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    opacity: 0.7,
  },
  // Section principale
  mainSection: {
    padding: '36px 32px 28px',
  },
  // Bloc confirmation
  confirmBadge: {
    backgroundColor: '#F0FBF4',
    border: '1px solid #d4edda',
    borderRadius: '8px',
    padding: '20px 24px',
    marginBottom: '28px',
    textAlign: 'center' as const,
  },
  confirmTitle: {
    color: '#1A1A1A',
    fontSize: '22px',
    fontWeight: '700',
    margin: '0 0 8px 0',
    fontFamily: 'Georgia, "Times New Roman", serif',
  },
  confirmSubtitle: {
    color: '#6B6560',
    fontSize: '14px',
    margin: '0 0 16px 0',
  },
  numeroLabel: {
    color: '#6B6560',
    fontSize: '11px',
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
    margin: '0 0 4px 0',
  },
  numeroPill: {
    display: 'inline-block',
    backgroundColor: '#1A1A1A',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '700',
    fontFamily: 'Georgia, "Times New Roman", serif',
    letterSpacing: '0.06em',
    padding: '8px 20px',
    borderRadius: '4px',
  },
  // Greeting
  greeting: {
    color: '#1A1A1A',
    fontSize: '15px',
    margin: '0 0 20px 0',
    lineHeight: '1.5',
  },
  // Bloc retrait
  retraitBlock: {
    backgroundColor: '#F9F5F0',
    border: '1px solid #E8E0D5',
    borderLeft: '4px solid #C4976A',
    borderRadius: '4px',
    padding: '18px 20px',
    marginBottom: '24px',
  },
  retraitTitle: {
    color: '#1A1A1A',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    margin: '0 0 12px 0',
  },
  retraitRow: {
    color: '#1A1A1A',
    fontSize: '14px',
    margin: '0 0 6px 0',
    lineHeight: '1.4',
  },
  retraitRowGris: {
    color: '#6B6560',
    fontSize: '13px',
    margin: '0 0 4px 0',
  },
  // Bloc paiement
  paiementBlock: {
    backgroundColor: '#FFF8EE',
    border: '1px solid #F0D9B5',
    borderRadius: '6px',
    padding: '16px 20px',
    marginBottom: '24px',
  },
  paiementTitle: {
    color: '#1A1A1A',
    fontSize: '13px',
    fontWeight: '700',
    margin: '0 0 8px 0',
    letterSpacing: '0.06em',
  },
  paiementText: {
    color: '#5a4a35',
    fontSize: '13px',
    margin: 0,
    lineHeight: '1.55',
  },
  // Section titre
  sectionTitle: {
    color: '#1A1A1A',
    fontSize: '14px',
    fontWeight: '700',
    margin: '0 0 12px 0',
    letterSpacing: '0.04em',
  },
  // Lignes articles
  articleRow: {
    borderBottom: '1px solid #E8E0D5',
    paddingTop: '10px',
    paddingBottom: '10px',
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
    margin: '0 0 2px 0',
  },
  articleQte: {
    color: '#6B6560',
    fontSize: '12px',
    margin: 0,
  },
  articlePrix: {
    color: '#1A1A1A',
    fontSize: '14px',
    fontWeight: '600',
    textAlign: 'right' as const,
    margin: 0,
  },
  articlePrixSub: {
    color: '#6B6560',
    fontSize: '11px',
    textAlign: 'right' as const,
    margin: '2px 0 0 0',
  },
  // Totaux
  totauxBlock: {
    borderTop: '2px solid #1A1A1A',
    paddingTop: '12px',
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
    margin: '6px 0 0 0',
  },
  // Infos client
  infoSection: {
    backgroundColor: '#F9F5F0',
    border: '1px solid #E8E0D5',
    borderRadius: '6px',
    padding: '16px 20px',
    marginTop: '24px',
    marginBottom: '24px',
  },
  infoTitle: {
    color: '#1A1A1A',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '0.06em',
    margin: '0 0 10px 0',
  },
  infoLine: {
    color: '#1A1A1A',
    fontSize: '13px',
    margin: '0 0 4px 0',
  },
  infoLabel: {
    color: '#6B6560',
    fontWeight: 'normal',
  },
  // Footer
  footer: {
    backgroundColor: '#1A1A1A',
    padding: '24px 32px',
    textAlign: 'center' as const,
  },
  footerText: {
    color: '#ffffff',
    fontSize: '13px',
    margin: '0 0 4px 0',
    lineHeight: '1.5',
  },
  footerTextMuted: {
    color: 'rgba(255,255,255,0.5)',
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

export default function CommandeConfirmationClient({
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
}: CommandeConfirmationClientProps) {
  const showSousTotal = sousTotal !== total

  return (
    <Html lang="fr">
      <Head />
      <Preview>
        Commande {numero} confirmée — À récupérer le {dateRetrait} à {heureRetrait}
      </Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>

          {/* ============================================================ */}
          {/* EN-TÊTE                                                       */}
          {/* ============================================================ */}
          <Section style={styles.header}>
            <Text style={styles.headerBrand}>Maison Sabathé</Text>
            <Text style={styles.headerTagline}>Boucherie artisanale · Ségoufielle</Text>
          </Section>

          {/* ============================================================ */}
          {/* CONFIRMATION                                                  */}
          {/* ============================================================ */}
          <Section style={styles.mainSection}>

            <Section style={styles.confirmBadge}>
              <Text style={styles.confirmTitle}>Commande confirmée ✓</Text>
              <Text style={styles.confirmSubtitle}>
                Merci pour votre commande, nous vous attendons en boutique.
              </Text>
              <Text style={styles.numeroLabel}>Numéro de commande</Text>
              <Text style={styles.numeroPill}>{numero}</Text>
            </Section>

            <Text style={styles.greeting}>
              Bonjour <strong>{prenom} {nom}</strong>,
              <br />
              <br />
              Votre commande a bien été enregistrée. Vous trouverez ci-dessous le récapitulatif
              complet ainsi que les informations de retrait.
            </Text>

            {/* ========================================================== */}
            {/* RETRAIT                                                      */}
            {/* ========================================================== */}
            <Section style={styles.retraitBlock}>
              <Text style={styles.retraitTitle}>Retrait en boutique</Text>
              <Text style={styles.retraitRow}>
                <strong>
                  {dateRetrait} à {heureRetrait}
                </strong>
              </Text>
              <Text style={styles.retraitRowGris}>Maison Sabathé — Ségoufielle (32600)</Text>
            </Section>

            {/* ========================================================== */}
            {/* PAIEMENT                                                     */}
            {/* ========================================================== */}
            <Section style={styles.paiementBlock}>
              <Text style={styles.paiementTitle}>Paiement en boutique</Text>
              <Text style={styles.paiementText}>
                Le règlement s&apos;effectue directement à la boucherie lors du retrait de votre
                commande. Le prix définitif vous sera communiqué par notre équipe — les montants
                indiqués ci-dessous sont donnés à titre indicatif.
              </Text>
            </Section>

            {/* ========================================================== */}
            {/* ARTICLES                                                     */}
            {/* ========================================================== */}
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
                  <Text style={styles.articleQte}>Qté&nbsp;: {ligne.quantite}</Text>
                </Column>
                <Column style={{ width: '120px', verticalAlign: 'top' }}>
                  <Text style={styles.articlePrix}>
                    {ligne.sousTotal != null ? fmt(ligne.sousTotal) : '—'}
                  </Text>
                  <Text style={styles.articlePrixSub}>
                    {ligne.libelléPrix} × {ligne.quantite}
                  </Text>
                </Column>
              </Row>
            ))}

            {/* Totaux */}
            <Section style={styles.totauxBlock}>
              {showSousTotal && (
                <Row style={{ marginBottom: '6px' }}>
                  <Column>
                    <Text style={{ ...styles.totalLabel, fontWeight: 'normal', color: '#6B6560', fontSize: '13px', margin: 0 }}>
                      Sous-total
                    </Text>
                  </Column>
                  <Column style={{ textAlign: 'right' as const }}>
                    <Text style={{ color: '#6B6560', fontSize: '13px', textAlign: 'right' as const, margin: 0 }}>
                      {fmt(sousTotal)}
                    </Text>
                  </Column>
                </Row>
              )}
              <Row>
                <Column>
                  <Text style={styles.totalLabel}>Total indicatif</Text>
                </Column>
                <Column>
                  <Text style={styles.totalMontant}>{fmt(total)}</Text>
                </Column>
              </Row>
              <Text style={styles.totalNote}>
                Prix indicatif — le montant définitif vous est communiqué lors du retrait.
              </Text>
            </Section>

            {/* ========================================================== */}
            {/* VOS INFORMATIONS                                             */}
            {/* ========================================================== */}
            <Section style={styles.infoSection}>
              <Text style={styles.infoTitle}>Vos informations</Text>
              <Text style={styles.infoLine}>
                <span style={styles.infoLabel}>Nom&nbsp;: </span>
                {prenom} {nom}
              </Text>
              <Text style={styles.infoLine}>
                <span style={styles.infoLabel}>Téléphone&nbsp;: </span>
                {telephone}
              </Text>
              <Text style={styles.infoLine}>
                <span style={styles.infoLabel}>Email&nbsp;: </span>
                {email}
              </Text>
              <Text style={styles.infoLine}>
                <span style={styles.infoLabel}>Ville&nbsp;: </span>
                {ville}
              </Text>
              {commentaire && (
                <Text style={styles.infoLine}>
                  <span style={styles.infoLabel}>Commentaire&nbsp;: </span>
                  {commentaire}
                </Text>
              )}
            </Section>

            <Hr style={styles.hr} />

            <Text style={{ color: '#6B6560', fontSize: '13px', margin: '20px 0 0 0', lineHeight: '1.6' }}>
              Une question sur votre commande&nbsp;? N&apos;hésitez pas à nous contacter directement
              à la boucherie.
              <br />
              À très bientôt,
              <br />
              <strong style={{ color: '#1A1A1A' }}>L&apos;équipe Maison Sabathé</strong>
            </Text>

          </Section>

          {/* ============================================================ */}
          {/* FOOTER                                                        */}
          {/* ============================================================ */}
          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              <strong style={{ color: '#C4976A' }}>Maison Sabathé</strong>
              {' '}&mdash;{' '}
              Boucherie artisanale
            </Text>
            <Text style={styles.footerText}>
              Ségoufielle (32600)
            </Text>
            <Text style={{ ...styles.footerTextMuted, marginTop: '10px' }}>
              Cet email confirme votre commande click &amp; collect.
              Le paiement s&apos;effectue en boutique au moment du retrait.
            </Text>
          </Section>

        </Container>
      </Body>
    </Html>
  )
}
