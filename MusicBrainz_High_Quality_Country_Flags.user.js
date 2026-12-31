// ==UserScript==
// @name         MusicBrainz: High Quality Country Flags
// @namespace    https://github.com/Lotheric/metabrainz-userscripts/
// @version      2026-12-31.1127
// @description  Replaces MusicBrainz country flags with Wikimedia SVGs. Shows historical flags based on date.
// @downloadURL  https://github.com/Lotheric/metabrainz-userscripts/raw/refs/heads/main/MusicBrainz_High_Quality_Country_Flags.user.js
// @updateURL    https://github.com/Lotheric/metabrainz-userscripts/raw/refs/heads/main/MusicBrainz_High_Quality_Country_Flags.user.js
// @author       Lotheric
// @tag          ai-created
// @icon         https://community.metabrainz.org/user_avatar/community.metabrainz.org/lotheric/288/88429_2.png
// @match        https://musicbrainz.org/*
// @match        https://beta.musicbrainz.org/*
// @grant        GM_xmlhttpRequest
// @connect      commons.wikimedia.org
// @connect      upload.wikimedia.org
// ==/UserScript==

(function () {
  'use strict';

  /**
   * @typedef {Object} HistoricalFlag
   * @property {string} before - ISO date string (YYYY-MM-DD). If the contextual date is before this date, use this flag.
   * @property {string} url    - Wikimedia SVG URL for the historical flag.
   */

  /**
   * @typedef {Object} Country
   * @property {string} name
   * @property {string} uuid
   * @property {string} code
   * @property {string} url
   * @property {HistoricalFlag[]} [historicalFlags] - Optional array of historical flags, sorted newest-first.
   */

  /** Full country list (shortened comment here for brevity in the header)
   *  Each entry may include an optional `historicalFlags` array:
   *    historicalFlags: [
   *      { before: 'YYYY-MM-DD', url: 'https://...' },
   *    ]
   *  When the page's contextual date (release date, event date, etc.) is before
   *  the `before` threshold, the historical flag URL is used instead of the
   *  current one. Multiple entries are supported, sorted newest-first.
   */
  const COUNTRIES = [
    { name: 'Afghanistan', uuid: 'aa95182f-df0a-3ad6-8bfb-4b63482cd276', code: 'AF', url: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Flag_of_the_Taliban.svg' },
    { name: 'Åland Islands', uuid: '3519cc6e-ae19-3d2c-9b9e-575a860ef8e1', code: 'AX', url: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Flag_of_%C3%85land.svg' },
    { name: 'Albania', uuid: '1c69b790-b46b-3e92-b6b4-93b4364badbc', code: 'AL', url: 'https://upload.wikimedia.org/wikipedia/commons/3/36/Flag_of_Albania.svg' },
    { name: 'Algeria', uuid: '28242750-534a-326b-8ed6-1b03dfb88cd0', code: 'DZ', url: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Flag_of_Algeria.svg' },
    { name: 'American Samoa', uuid: 'e228a3c1-53c0-3ec9-842b-ec1b2138e387', code: 'AS', url: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Flag_of_American_Samoa.svg' },
    { name: 'Andorra', uuid: 'e01da61e-99a8-3c76-a27d-774c3f4982f0', code: 'AD', url: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Flag_of_Andorra.svg' },
    { name: 'Angola', uuid: '2afd5d6a-5fee-3836-8783-44d0ec9ac115', code: 'AO', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Flag_of_Angola.svg' },
    { name: 'Anguilla', uuid: 'eed9e8bb-b48f-30af-95f5-f178762ee515', code: 'AI', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Flag_of_Anguilla.svg' },
    { name: 'Antarctica', uuid: 'aca6cbc7-4f3b-3020-8de3-c21718fe24f1', code: 'AQ', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/True_South_Antarctic_Flag.svg' },
    { name: 'Antigua and Barbuda', uuid: '2a8cc14f-8d47-389b-b54d-e94312b23d27', code: 'AG', url: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Flag_of_Antigua_and_Barbuda.svg' },
    { name: 'Argentina', uuid: '0df04709-c7d8-3b55-a6ea-f3e5069a947b', code: 'AR', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Argentina.svg' },
    { name: 'Armenia', uuid: '6474fa20-e0d6-3ef2-95ce-a6f73408cd5e', code: 'AM', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Flag_of_Armenia.svg' },
    { name: 'Aruba', uuid: 'ae8222dd-0b5b-3962-9671-30375b625ce9', code: 'AW', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Flag_of_Aruba.svg' },
    { name: 'Australia', uuid: '106e0bec-b638-3b37-b731-f53d507dc00e', code: 'AU', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Australia.svg' },
    { name: 'Austria', uuid: 'caac77d1-a5c8-3e6e-8e27-90b44dcc1446', code: 'AT', url: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Flag_of_Austria.svg' },
    { name: 'Azerbaijan', uuid: 'b211ad01-2f7d-32e9-80ed-cfd6c9eb6845', code: 'AZ', url: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Flag_of_Azerbaijan.svg' },
    { name: 'Bahamas', uuid: 'f8b33963-7364-33be-8c6c-5ab2e1075ae1', code: 'BS', url: 'https://upload.wikimedia.org/wikipedia/commons/9/93/Flag_of_the_Bahamas.svg' },
    { name: 'Bahrein', uuid: '65f4f7a6-d3c1-3a6b-a726-85e147d555b7', code: 'BH', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2c/Flag_of_Bahrain.svg' },
    { name: 'Bangladesh', uuid: '20395c3e-610c-34fd-9995-6b6f299121f2', code: 'BD', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Flag_of_Bangladesh.svg' },
    { name: 'Barbados', uuid: 'e5d8d205-81d3-3cd3-8956-d5aaa0c0173f', code: 'BB', url: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Flag_of_Barbados.svg' },
    { name: 'Belarus', uuid: '660e3c48-b301-3c8c-9708-0f71d5d094d6', code: 'BY', url: 'https://upload.wikimedia.org/wikipedia/commons/8/85/Flag_of_Belarus.svg' },
    { name: 'Belgium', uuid: '5b8a5ee5-0bb3-34cf-9a75-c27c44e341fc', code: 'BE', url: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Flag_of_Belgium.svg' },
    { name: 'Belize', uuid: '6bf45af6-f1bf-357c-91b5-9593a9c32cb0', code: 'BZ', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e7/Flag_of_Belize.svg' },
    { name: 'Benin', uuid: '1f72ee74-2d3f-3a40-846b-e3d780b73dd2', code: 'BJ', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0a/Flag_of_Benin.svg' },
    { name: 'Bermuda', uuid: 'df3bbd94-6a4c-3fc3-bb6e-cd701623db8a', code: 'BM', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Flag_of_Bermuda.svg' },
    { name: 'Bhutan', uuid: '2cbd5484-647d-3752-8acd-933ced4f9a24', code: 'BT', url: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Flag_of_Bhutan.svg' },
    { name: 'Bolivia', uuid: 'a5aed4a3-8ce1-3ab3-bfee-b008cff6b857', code: 'BO', url: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Flag_of_Bolivia.svg' },
    { name: 'Bonaire, Sint Eustatius and Saba', uuid: 'fa3bd744-11d5-3ce1-ad1a-0254f178f9b1', code: 'BQ', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/Flag_of_Bonaire.svg' },
    { name: 'Bosnia and Herzegovina', uuid: 'f2b64f81-6d36-35b3-94b9-5ba53d693914', code: 'BA', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Flag_of_Bosnia_and_Herzegovina.svg' },
    { name: 'Bostwana', uuid: 'e5e11b08-d26d-341c-af28-69d3c26607f7', code: 'BW', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Flag_of_Botswana.svg' },
    { name: 'Bouvet Island', uuid: '3413ecd3-a1f0-3e21-a226-d9ff3ed480b7', code: 'BV', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d9/Flag_of_Norway.svg' },
    {
      name: 'Brazil', uuid: 'f45b47f8-5796-386e-b172-6c31b009a5d8', code: 'BR', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Brazil.svg', historicalFlags: [
        { before: '1992-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/Flag_of_Brazil_%281968–1992%29.svg' },
        { before: '1968-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Flag_of_Brazil_%281960–1968%29.svg' },
        { before: '1960-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/9/92/Flag_of_Brazil_%281889–1960%29.svg' },
        { before: '1889-11-19', url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Flag_of_Brazil_%28November_1889%29.svg' },
        { before: '1889-11-15', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Flag_of_Brazil_%281853-1889%29.svg' },
        { before: '1853-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Flag_of_Brazil_%281822–1853%29.svg' },
        { before: '1822-12-01', url: 'https://upload.wikimedia.org/wikipedia/commons/5/50/Flag_of_the_Kingdom_of_Brazil_%281822%29.svg' },
      ]
    },
    { name: 'British Indian Ocean Territory', uuid: '41c97db3-0719-363f-ad0b-79451e0f381b', code: 'IO', url: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Flag_of_the_British_Indian_Ocean_Territory_2025.svg' },
    { name: 'British Virgin Islands', uuid: '8562c2e5-eabb-3fad-96f2-f536a93a2957', code: 'VG', url: 'https://upload.wikimedia.org/wikipedia/commons/4/42/Flag_of_the_British_Virgin_Islands.svg' },
    { name: 'Brunei', uuid: '5d1fe672-9c9a-3d58-a221-4b23e9274709', code: 'BN', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Flag_of_Brunei.svg' },
    { name: 'Bulgaria', uuid: '114c14ad-9776-34e9-81b0-6299507f3771', code: 'BG', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Flag_of_Bulgaria.svg' },
    { name: 'Burkina Faso', uuid: '5f886d01-5c12-3abb-b8be-d758b282ab05', code: 'BF', url: 'https://upload.wikimedia.org/wikipedia/commons/3/31/Flag_of_Burkina_Faso.svg' },
    { name: 'Burundi', uuid: 'bd96f09c-c2a8-3996-b52f-291521b688c0', code: 'BI', url: 'https://upload.wikimedia.org/wikipedia/commons/5/50/Flag_of_Burundi.svg' },
    { name: 'Cambodia', uuid: 'ee26e886-87f5-33a2-8e8e-f9591490426d', code: 'KH', url: 'https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_Cambodia.svg' },
    { name: 'Cameroon', uuid: 'bf132644-e3ee-3bfc-9323-7f82824e4945', code: 'CM', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Flag_of_Cameroon.svg' },
    { name: 'Cape Verde', uuid: '41d328a3-01da-35c2-b26e-69c56d7121d1', code: 'CV', url: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Flag_of_Cape_Verde_%283-2%29.svg' },
    { name: 'Cayman Islands', uuid: '5dd25184-711c-3e6a-b089-572cd095f287', code: 'KY', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Flag_of_the_Cayman_Islands.svg' },
    {
      name: 'Canada', uuid: '71bbafaa-e825-3e15-8ca9-017dcad1748b', code: 'CA', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Canada.svg', historicalFlags: [
        { before: '1965-02-15', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Flag_of_Canada_%281957–1965%29.svg' },
        { before: '1957-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Flag_of_Canada_%281921–1957%29.svg' },
      ]
    },
    { name: 'Central African Republic', uuid: '863f49fc-16d0-3fa8-beae-242fc8ab114b', code: 'CF', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Flag_of_the_Central_African_Republic.svg' },
    { name: 'Chad', uuid: '6ce82d72-8123-3365-ab34-7b20581a34cf', code: 'TD', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Flag_of_Chad.svg' },
    { name: 'Chile', uuid: '82d5f4d6-aed4-3ff5-81d1-5363ac6e97a7', code: 'CL', url: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Flag_of_Chile.svg' },
    { name: 'China', uuid: '7c81bb69-a99b-3487-b6d4-0f76d7a29ca0', code: 'CN', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Flag_of_the_People%27s_Republic_of_China.svg' },
    { name: 'Christmas Island', uuid: '5bc803ff-c3f9-3c36-a7d6-80bc1ab4a34e', code: 'CX', url: 'https://upload.wikimedia.org/wikipedia/commons/6/67/Flag_of_Christmas_Island.svg' },
    { name: 'Cocos (Keeling) Islands', uuid: '3df32a28-e4b2-3c27-a85e-328e3f978bc5', code: 'CC', url: 'https://upload.wikimedia.org/wikipedia/en/7/74/Flag_of_the_Cocos_%28Keeling%29_Islands.svg' },
    { name: 'Colombia', uuid: '02b60d8d-7164-339d-868d-22d147d9f74a', code: 'CO', url: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Colombia.svg' },
    { name: 'Comoros', uuid: 'f8002d93-3b43-3bb7-84dd-4766ff7e5b3b', code: 'KM', url: 'https://upload.wikimedia.org/wikipedia/commons/9/94/Flag_of_the_Comoros.svg' },
    { name: 'Congo', uuid: '185bc3c4-4c5a-3f69-9384-7c280dfdf072', code: 'CG', url: 'https://upload.wikimedia.org/wikipedia/commons/9/92/Flag_of_the_Republic_of_the_Congo.svg' },
    { name: 'Cook Islands', uuid: 'ef1ab25c-717b-30a8-8943-f9937aad8d1f', code: 'CK', url: 'https://upload.wikimedia.org/wikipedia/commons/3/35/Flag_of_the_Cook_Islands.svg' },
    { name: 'Costa Rica', uuid: 'ba544658-8266-36cb-ac0e-3bdfbf52cb00', code: 'CR', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Flag_of_Costa_Rica.svg' },
    { name: 'Côte d\'Ivoire', uuid: 'e56e3d7a-4b90-3546-8450-49548050924a', code: 'CI', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Flag_of_Côte_d%27Ivoire.svg' },
    { name: 'Croatia', uuid: '7d30afff-e425-356a-873e-17ae9745b31d', code: 'HR', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/Flag_of_Croatia.svg' },
    { name: 'Cuba', uuid: 'b06c4e86-97f7-3419-84a9-a23c60ea0b22', code: 'CU', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Flag_of_Cuba.svg' },
    { name: 'Curaçao', uuid: '53ccc8be-1551-3e28-965b-7f95465f2093', code: 'CW', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Flag_of_Curaçao.svg' },
    { name: 'Cyprus', uuid: 'a75b525f-8c01-31f6-975e-4a32a2b001d5', code: 'CY', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Flag_of_Cyprus.svg' },
    { name: 'Czechia', uuid: '51d34c28-61bf-3d21-849f-7492672a9d44', code: 'CZ', url: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Flag_of_the_Czech_Republic.svg' },
    { name: 'Czechoslovakia', uuid: '88f49821-05a3-3bbc-a24b-bbd6b918c07b', code: 'XC', url: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Flag_of_the_Czech_Republic.svg' },
    { name: 'Democratic Republic of the Congo', uuid: 'd1733e16-9064-3181-961d-d56f8599969b', code: 'CD', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Flag_of_the_Democratic_Republic_of_the_Congo.svg' },
    { name: 'Denmark', uuid: '4757b525-2a60-324a-b060-578765d2c993', code: 'DK', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Denmark.svg' },
    { name: 'Djibouti', uuid: 'aa560de1-9e56-38ab-8d20-6133be7f3f2a', code: 'DJ', url: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Flag_of_Djibouti.svg' },
    { name: 'Dominica', uuid: '9898ec17-2174-3a61-9e3b-3f51b3ee4de1', code: 'DM', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c4/Flag_of_Dominica.svg' },
    { name: 'Dominican Republic', uuid: '696cb3e0-5084-30ab-9916-65ece70adbf6', code: 'DO', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Flag_of_the_Dominican_Republic.svg' },
    { name: 'East Germany', uuid: 'd907b0ac-2956-386f-a246-62d55779aae1', code: 'XG', url: 'https://upload.wikimedia.org/wikipedia/commons/9/97/Flag_of_the_German_Democratic_Republic.svg' },
    { name: 'Ecuador', uuid: '967abc0e-f680-3cde-95d0-0b79b977d410', code: 'EC', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Flag_of_Ecuador.svg' },
    { name: 'Egypt', uuid: '8e0551f2-95c2-3cc0-a0a9-f2d344f10667', code: 'EG', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Flag_of_Egypt.svg' },
    { name: 'El Salvador', uuid: 'f2fa4bfb-97aa-3db4-8d49-cc64969ce1a7', code: 'SV', url: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Flag_of_El_Salvador.svg' },
    { name: 'Equatorial Guinea', uuid: '218e28fc-7e19-3700-b4d5-5d9199a59418', code: 'GQ', url: 'https://upload.wikimedia.org/wikipedia/commons/3/31/Flag_of_Equatorial_Guinea.svg' },
    { name: 'Eritrea', uuid: '2005d841-29df-3445-8b5c-c981de756bd3', code: 'ER', url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Flag_of_Eritrea.svg' },
    { name: 'Estonia', uuid: 'e1c1215f-dcc0-35b4-b840-d2ca2151593b', code: 'EE', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Flag_of_Estonia.svg' },
    { name: 'Eswatini', uuid: '564741c6-943e-313b-86fa-9819d595281b', code: 'SZ', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Flag_of_Eswatini.svg' },
    { name: 'Ethiopia', uuid: '96699ab4-4bbf-332e-b037-b0119821f792', code: 'ET', url: 'https://upload.wikimedia.org/wikipedia/commons/7/71/Flag_of_Ethiopia.svg' },
    { name: 'Europe', uuid: '89a675c2-3e37-3518-b83c-418bad59a85a', code: 'XE', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Flag_of_Europe.svg' },
    { name: 'Falkland Islands', uuid: 'baa270d6-bb10-38d1-87bd-42a82b4efa9c', code: 'FK', url: 'https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_of_the_Falkland_Islands.svg' },
    { name: 'Faroe Islands', uuid: '9ed3be5f-d54c-3add-a6a6-76c0cca54fd8', code: 'FO', url: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Flag_of_the_Faroe_Islands.svg' },
    { name: 'Federated States of Micronesia', uuid: 'aabae773-4997-37ba-950a-394c06847631', code: 'FM', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Flag_of_the_Federated_States_of_Micronesia.svg' },
    { name: 'Fiji', uuid: '031eba2b-79b5-3314-a14b-288407ad42ab', code: 'FJ', url: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Flag_of_Fiji.svg' },
    { name: 'Finland', uuid: '6a264f94-6ff1-30b1-9a81-41f7bfabd616', code: 'FI', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Flag_of_Finland.svg' },
    {
      name: 'France', uuid: '08310658-51eb-3801-80de-5a0739207115', code: 'FR', url: 'https://upload.wikimedia.org/wikipedia/en/c/c3/Flag_of_France.svg', historicalFlags: [
        { before: '2020-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Flag_of_France_%281974–2020%29.svg' },
        { before: '1976-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Flag_of_France_%281958–1976%29.svg' },
        { before: '1958-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f4/Drapeau_de_la_République_Française_utilisé_par_l%27Élysée_%282020-Présent%29.svg' },
      ]
    },
    { name: 'French Guiana', uuid: 'bc6f4b9a-3b76-33ca-bde3-2ae452afe66a', code: 'GF', url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Flag_of_French_Guiana.svg' },
    { name: 'French Polynesia', uuid: '8b681e01-6c95-3b24-ae60-5cdbcb1d7dce', code: 'PF', url: 'https://upload.wikimedia.org/wikipedia/commons/d/db/Flag_of_French_Polynesia.svg' },
    { name: 'French Southern Territories', uuid: '0be4bfaf-17e0-3c0f-9f46-ed9ccdbe86a6', code: 'TF', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Flag_of_the_French_Southern_and_Antarctic_Lands.svg' },
    { name: 'Gabon', uuid: 'd14441fe-3bce-34b5-aed5-dfbe987329c9', code: 'GA', url: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Flag_of_Gabon.svg' },
    { name: 'Gambia', uuid: '52641fae-20e3-3698-9fa9-1849f2c79ab8', code: 'GM', url: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Flag_of_The_Gambia.svg' },
    { name: 'Georgia', uuid: '7e081aa0-817b-3ae0-9fe2-4bb4e3b3cc95', code: 'GE', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Flag_of_Georgia.svg' },
    { name: 'Germany', uuid: '85752fda-13c4-31a3-bee5-0e5cb1f51dad', code: 'DE', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Germany.svg' },
    { name: 'Ghana', uuid: 'cf48f4b4-28f0-39ab-9104-650324a1d1c8', code: 'GH', url: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Flag_of_Ghana.svg' },
    { name: 'Gibraltar', uuid: 'dd59627f-9549-3408-9a4a-65f7ba546290', code: 'GI', url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Flag_of_Gibraltar.svg' },
    { name: 'Greece', uuid: '803db0ca-b6ed-3bbc-aeb8-f89efd0a2168', code: 'GR', url: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Flag_of_Greece.svg' },
    { name: 'Greenland', uuid: 'e9bf9b1c-5cb4-3487-88e1-19da70caa9c9', code: 'GL', url: 'https://upload.wikimedia.org/wikipedia/commons/0/09/Flag_of_Greenland.svg' },
    { name: 'Grenada', uuid: '217e2eb3-0a3a-3b59-9eaa-a7465c1417ff', code: 'GD', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Flag_of_Grenada.svg' },
    { name: 'Guadeloupe', uuid: '338346f8-4dc2-38e8-a009-5a3e1585348f', code: 'GP', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Flag_of_Guadeloupe_%28UPLG%29.svg' },
    { name: 'Guam', uuid: '43dd540a-78cd-319f-bab9-214b5430f3f2', code: 'GU', url: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Flag_of_Guam.svg' },
    { name: 'Guatemala', uuid: '01448ddc-6ee3-3fa4-b136-507d984e31ee', code: 'GT', url: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Flag_of_Guatemala.svg' },
    { name: 'Guernsey', uuid: '6a89d88d-cd53-3d32-b41e-f6c7ab14649b', code: 'GG', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Flag_of_Guernsey.svg' },
    { name: 'Guinea', uuid: 'a58af0f8-b238-3da2-a57b-4aa0ff4ab574', code: 'GN', url: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Flag_of_Guinea.svg' },
    { name: 'Guinea-Bissau', uuid: '4f01a1af-02ca-3b28-a64f-f38c36c08879', code: 'GW', url: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Flag_of_Guinea-Bissau.svg' },
    { name: 'Guyana', uuid: 'c4a33ce9-580e-3d57-9c32-f75daf2f75ef', code: 'GY', url: 'https://upload.wikimedia.org/wikipedia/commons/9/99/Flag_of_Guyana.svg' },
    { name: 'Haiti', uuid: 'cf25d306-7da5-3878-a2b1-a0370f847308', code: 'HT', url: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Flag_of_Haiti.svg' },
    { name: 'Heard Island and McDonald Islands', uuid: '457accb6-fe97-307e-89a9-bad912a60e4e', code: 'HM', url: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Flag_of_Australia_%28converted%29.svg' },
    { name: 'Honduras', uuid: '0c3ea915-4e49-34fc-b702-debb216fd7fa', code: 'HN', url: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Flag_of_Honduras_%281949–2022%2C_2026–present%29.svg' },
    { name: 'Hong Kong', uuid: '0373cdff-eac8-3fbc-92dc-36a607da06d1', code: 'HK', url: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Flag_of_Hong_Kong.svg' },
    { name: 'Hungary', uuid: '312bc5bb-7e43-3e63-81c6-b4d712b37b2c', code: 'HU', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c1/Flag_of_Hungary.svg' },
    { name: 'Iceland', uuid: '48802a32-075a-3805-a183-277c66047693', code: 'IS', url: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Flag_of_Iceland.svg' },
    { name: 'India', uuid: 'd31a9a15-537f-3669-ad53-25753ddd2772', code: 'IN', url: 'https://upload.wikimedia.org/wikipedia/en/4/41/Flag_of_India.svg' },
    { name: 'Indonesia', uuid: 'd3a68bd0-7419-3f99-a5bd-204d6e057089', code: 'ID', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Flag_of_Indonesia.svg' },
    { name: 'Iran', uuid: 'a63fbc7f-af00-33c7-8616-3e86df9fc16b', code: 'IR', url: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Flag_of_Iran_%28official%29.svg' },
    { name: 'Iraq', uuid: 'b0525ccb-15e9-3c56-81fa-471db3b31cfa', code: 'IQ', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Flag_of_Iraq.svg' },
    { name: 'Ireland', uuid: '390b05d4-11ec-3bce-a343-703a366b34a5', code: 'IE', url: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Flag_of_Ireland.svg' },
    { name: 'Isle of Man', uuid: 'e9857f2e-5db7-36a0-b4a9-c7c32d1b3172', code: 'IM', url: 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Flag_of_the_Isle_of_Mann.svg' },
    { name: 'Israel', uuid: '03691455-bb46-37e3-91d2-cb064a35ffcc', code: 'IL', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Flag_of_Israel.svg' },
    { name: 'Italy', uuid: 'c6500277-9a3d-349b-bf30-41afdbf42add', code: 'IT', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Italy.svg' },
    { name: 'Jamaica', uuid: '2dd47a64-91d5-3b13-bc94-80043ed063d7', code: 'JM', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0a/Flag_of_Jamaica.svg' },
    { name: 'Japan', uuid: '2db42837-c832-3c27-b4a3-08198f75693c', code: 'JP', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Japan.svg' },
    { name: 'Jersey', uuid: '74c0ac9d-cda7-38be-a0c9-43611c5779dc', code: 'JE', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/Flag_of_Jersey.svg' },
    { name: 'Jordan', uuid: '2e40127e-0b8a-3a01-bfbc-58c7fcdba532', code: 'JO', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c0/Flag_of_Jordan.svg' },
    { name: 'Kazakhstan', uuid: '92d52542-3363-351c-a8b6-d991e0bccb8f', code: 'KZ', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Flag_of_Kazakhstan.svg' },
    { name: 'Kenya', uuid: '023da4a0-acee-3fb1-b91e-5de74ccf787b', code: 'KE', url: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Flag_of_Kenya.svg' },
    { name: 'Kiribati', uuid: '2b425457-0a4f-3282-9d2f-0a0e0f7db2e5', code: 'KI', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Flag_of_Kiribati.svg' },
    { name: 'Kosovo', uuid: '7b6ae6b7-6f4f-43df-aab8-0c72531ea8ae', code: 'XK', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1f/Flag_of_Kosovo.svg' },
    { name: 'Kuwait', uuid: 'f03f2625-dc7d-38b2-a058-4e9ca0e10424', code: 'KW', url: 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Flag_of_Kuwait.svg' },
    { name: 'Kyrgyzstan', uuid: '188b4a6b-a4d8-3864-ba46-8446c7b658b4', code: 'KG', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Flag_of_Kyrgyzstan.svg' },
    { name: 'Laos', uuid: 'c81cb1f4-0858-3f28-9082-c06e2ce24bea', code: 'LA', url: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Flag_of_Laos.svg' },
    { name: 'Latvia', uuid: '66eb3e73-d69e-3581-9a23-a73b4c64c8dd', code: 'LV', url: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Flag_of_Latvia.svg' },
    { name: 'Lebanon', uuid: '8138206e-5786-3f86-a53b-19a7303e7419', code: 'LB', url: 'https://upload.wikimedia.org/wikipedia/commons/5/59/Flag_of_Lebanon.svg' },
    { name: 'Lesotho', uuid: 'c5011696-e744-3946-a2c1-e3fe7e6dde37', code: 'LS', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Flag_of_Lesotho.svg' },
    { name: 'Liberia', uuid: 'd66e68e6-6410-3d34-a8aa-9242045ed593', code: 'LR', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Flag_of_Liberia.svg' },
    { name: 'Libya', uuid: '1509aaae-8271-30cb-89c1-d8660cf73975', code: 'LY', url: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Flag_of_Libya.svg' },
    { name: 'Liechtenstein', uuid: 'd2007481-eefe-37c0-be71-2256dfe148cb', code: 'LI', url: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Flag_of_Liechtenstein.svg' },
    { name: 'Lithuania', uuid: '0785dc14-96af-3dc4-bde4-dcdfc2e2d0d6', code: 'LT', url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Flag_of_Lithuania.svg' },
    { name: 'Luxembourg', uuid: '563d21b7-4a8e-35e2-83a7-7804baefbfa7', code: 'LU', url: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Flag_of_Luxembourg.svg' },
    { name: 'Macao', uuid: 'ed4e8ad9-2b33-3133-b105-28bb719d6ce8', code: 'MO', url: 'https://upload.wikimedia.org/wikipedia/commons/6/63/Flag_of_Macau.svg' },
    { name: 'Madagascar', uuid: 'f3a30678-3d23-3f42-8056-d32ebe58c66d', code: 'MG', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Flag_of_Madagascar.svg' },
    { name: 'Malawi', uuid: 'b4d3ff41-ead2-300f-9c11-f73f8ad39678', code: 'MW', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Flag_of_Malawi.svg' },
    { name: 'Malaysia', uuid: '305d19c7-c040-349c-8d5f-6ac75d2d2a09', code: 'MY', url: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Flag_of_Malaysia.svg' },
    { name: 'Maldives', uuid: 'a195ee41-7f39-3a60-83ca-4a6f91cd4d2e', code: 'MV', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Flag_of_Maldives.svg' },
    { name: 'Mali', uuid: 'c35e6d5e-9011-32e5-a23f-9e7639b7350c', code: 'ML', url: 'https://upload.wikimedia.org/wikipedia/commons/9/92/Flag_of_Mali.svg' },
    { name: 'Malta', uuid: '050c94f7-1413-3a34-bb90-4a94f3bb2084', code: 'MT', url: 'https://upload.wikimedia.org/wikipedia/commons/7/73/Flag_of_Malta.svg' },
    { name: 'Marshall Islands', uuid: 'bf8c2e6f-2401-3a52-aad2-7e8baa8b447e', code: 'MH', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/Flag_of_the_Marshall_Islands.svg' },
    { name: 'Martinique', uuid: 'b939dcaa-4729-34e0-a398-d22fba4407cd', code: 'MQ', url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Flag-of-Martinique.svg' },
    { name: 'Mauritania', uuid: '657e69c5-cda0-3592-9d39-85b55610bc40', code: 'MR', url: 'https://upload.wikimedia.org/wikipedia/commons/4/43/Flag_of_Mauritania.svg' },
    { name: 'Mauritius', uuid: 'bb019165-42ef-3470-bcb8-36d1b45e4bc1', code: 'MU', url: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Flag_of_Mauritius.svg' },
    { name: 'Mayotte', uuid: '00ff2645-3ec9-36d6-9ea9-757363641c83', code: 'YT', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Flag_of_Mayotte_%28local%29.svg' },
    { name: 'Mexico', uuid: '3e08b2cd-69f3-317c-b1e4-e71be581839e', code: 'MX', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Mexico.svg' },
    { name: 'Moldova', uuid: '560ddb6d-4304-3938-8407-c96605226fad', code: 'MD', url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Flag_of_Moldova.svg' },
    { name: 'Monaco', uuid: '6f26d528-4467-3ecb-b105-10daf3466b40', code: 'MC', url: 'https://upload.wikimedia.org/wikipedia/commons/e/ea/Flag_of_Monaco.svg' },
    { name: 'Mongolia', uuid: '84360c54-1763-3146-ae38-a439c72fd4ea', code: 'MN', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Flag_of_Mongolia.svg' },
    { name: 'Montenegro', uuid: '6f8faf25-44cb-313b-9162-77145cdc192d', code: 'ME', url: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Flag_of_Montenegro.svg' },
    { name: 'Montserrat', uuid: '290ea438-1cb6-35e1-9755-6ab123214293', code: 'MS', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Flag_of_Montserrat.svg' },
    { name: 'Morocco', uuid: 'b84d8617-249a-3a06-849d-fc5c25e2249b', code: 'MA', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2c/Flag_of_Morocco.svg' },
    { name: 'Mozambique', uuid: '325ce9a0-d58f-3564-b24e-647b33098767', code: 'MZ', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Flag_of_Mozambique.svg' },
    { name: 'Myanmar', uuid: 'fb1fb575-39ee-34d8-a744-6a880700fd73', code: 'MM', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Flag_of_Myanmar.svg' },
    { name: 'Namibia', uuid: 'cd4fadac-d701-3401-8516-420de2cb4e5c', code: 'NA', url: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Flag_of_Namibia.svg' },
    { name: 'Nauru', uuid: '7784f515-5886-3831-9b33-a7f665795d7f', code: 'NR', url: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Flag_of_Nauru.svg' },
    { name: 'Nepal', uuid: '8815c87e-cf3f-362c-a5c6-05ce853a4c79', code: 'NP', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Flag_of_Nepal_%28with_spacing%2C_aspect_ratio_4-3%29.svg' },
    { name: 'Netherlands', uuid: 'ef1b7cc0-cd26-36f4-8ea0-04d9623786c7', code: 'NL', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_the_Netherlands.svg' },
    { name: 'Netherlands Antilles', uuid: 'c741c28e-cbec-3977-88c8-583a8af62522', code: 'AN', url: 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Flag_of_the_Netherlands_Antilles_%281986–2010%29.svg' },
    { name: 'New Caledonia', uuid: '404fc992-ba17-39ac-a283-20f0b7cbbb60', code: 'NC', url: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Flag_of_FLNKS.svg' },
    { name: 'New Zealand', uuid: '8524c7d9-f472-3890-a458-f28d5081d9c4', code: 'NZ', url: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Flag_of_New_Zealand.svg' },
    { name: 'Nicaragua', uuid: 'd2b87acd-06ce-3c71-b3ff-a35d914bbabe', code: 'NI', url: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Flag_of_Nicaragua.svg' },
    { name: 'Niger', uuid: 'f27e792b-ddd2-3a70-bdd4-41fb11534b57', code: 'NE', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f4/Flag_of_Niger.svg' },
    { name: 'Nigeria', uuid: '1e23d84b-202e-3fc8-8c49-debc71e9eb16', code: 'NG', url: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Flag_of_Nigeria.svg' },
    { name: 'Niue', uuid: '7fc2feb2-0d33-31ef-b496-b812a4dd2965', code: 'NU', url: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Flag_of_Niue.svg' },
    { name: 'Norfolk Island', uuid: 'a2b3b8cb-79e8-3c26-8a2a-3ccc7dd80cda', code: 'NF', url: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Flag_of_Norfolk_Island.svg' },
    { name: 'Northern Mariana Islands', uuid: '9a84fea2-1c1f-3908-a44a-6fa2b6fa7b26', code: 'MP', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Flag_of_the_Northern_Mariana_Islands.svg' },
    { name: 'North Korea', uuid: '445e806f-2e04-3f9a-89eb-ef5c4e97b365', code: 'KP', url: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Flag_of_North_Korea_%2820-33%29.svg' },
    { name: 'North Macedonia', uuid: 'fa75cdb9-cbc4-35de-8bf4-a21e7b811484', code: 'MK', url: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Flag_of_North_Macedonia.svg' },
    { name: 'Norway', uuid: '6743d351-6f37-3049-9724-5041161fff4d', code: 'NO', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Norway.svg' },
    { name: 'Oman', uuid: '7ccdff29-2e00-3e50-9520-b9ea1e918bc2', code: 'OM', url: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Flag_of_Oman.svg' },
    { name: 'Pakistan', uuid: '7c87112d-504d-31f1-8147-11ff45fc3bfd', code: 'PK', url: 'https://upload.wikimedia.org/wikipedia/commons/3/32/Flag_of_Pakistan.svg' },
    { name: 'Palau', uuid: '9d800529-1ef8-39bb-9e42-1fa74f2eac97', code: 'PW', url: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Flag_of_Palau.svg' },
    { name: 'Palestine', uuid: '7d24dd34-a00f-37a1-8307-f2ef1dd3dbcd', code: 'PS', url: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Flag_of_Palestine.svg' },
    { name: 'Panama', uuid: '6f85633b-dff4-3fb4-babd-fb89b3628041', code: 'PA', url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Flag_of_Panama.svg' },
    { name: 'Papua New Guinea', uuid: '2366f623-b236-3073-bbfe-c26d6d6f195f', code: 'PG', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Flag_of_Papua_New_Guinea.svg' },
    { name: 'Paraguay', uuid: '0a750c98-a7a5-3d55-bd52-f6e9011b1537', code: 'PY', url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Flag_of_Paraguay.svg' },
    { name: 'Peru', uuid: '719f6082-95c7-3dd5-9503-e143010a6cc1', code: 'PE', url: 'https://upload.wikimedia.org/wikipedia/commons/c/cf/Flag_of_Peru.svg' },
    { name: 'Philippines', uuid: '786532a5-2e36-315a-bdf2-221dc1b64b72', code: 'PH', url: 'https://upload.wikimedia.org/wikipedia/commons/9/99/Flag_of_the_Philippines.svg' },
    { name: 'Pitcairn', uuid: '27b5df20-d817-3126-b3a0-1be6a75f7496', code: 'PN', url: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Flag_of_the_Pitcairn_Islands.svg' },
    { name: 'Poland', uuid: 'dd7f80c8-f017-3d01-8608-2a8c9c32b954', code: 'PL', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Poland.svg' },
    { name: 'Portugal', uuid: '781b0c54-3d54-362d-a941-8a617def4992', code: 'PT', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Flag_of_Portugal_%28official%29.svg' },
    { name: 'Puerto Rico', uuid: '3906cf32-00a7-32df-93cc-4710c5f5a542', code: 'PR', url: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Flag_of_Puerto_Rico.svg' },
    { name: 'Qatar', uuid: '348dcc25-7bb6-3f75-8739-97eabc84a330', code: 'QA', url: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Flag_of_Qatar.svg' },
    { name: 'Réunion', uuid: '6de750e8-8280-37cf-bd98-0dd800419a18', code: 'RE', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Proposed_flag_of_Réunion_%28VAR%29.svg' },
    { name: 'Romania', uuid: '61ed84b8-5a10-30a7-8376-ccd51801d6d1', code: 'RO', url: 'https://upload.wikimedia.org/wikipedia/commons/7/73/Flag_of_Romania.svg' },
    { name: 'Russia', uuid: '1f1fc3a4-9500-39b8-9f10-f0a465557eef', code: 'RU', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Russia.svg' },
    { name: 'Rwanda', uuid: '5921efcf-344c-3e55-829d-34fca714fcde', code: 'RW', url: 'https://upload.wikimedia.org/wikipedia/commons/1/17/Flag_of_Rwanda.svg' },
    { name: 'Saint Barthélemy', uuid: '47a4fef9-c697-3b37-8978-a3bcef251eb4', code: 'BL', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Flag_of_Saint_Barthélemy_%28local%29.svg' },
    { name: 'Saint Helena, Ascension and Tristan da Cunha', uuid: '6a0bbdbb-dc50-36f0-98a9-49beadb9d0b2', code: 'SH', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Flag_of_the_United_Kingdom_%281-2%29.svg' },
    { name: 'Saint Kitts and Nevis', uuid: 'b1439904-121a-38fb-8708-0573cb42e2ef', code: 'KN', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Flag_of_Saint_Kitts_and_Nevis.svg' },
    { name: 'Saint Lucia', uuid: '178709ab-9e22-39ae-a93c-55e66a8183c2', code: 'LC', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Flag_of_Saint_Lucia.svg' },
    { name: 'Saint Martin (French Part)', uuid: 'cf9b9b79-1ebc-3b62-9e86-7cf03fb7d548', code: 'MF', url: 'https://upload.wikimedia.org/wikipedia/en/c/c3/Flag_of_France.svg' },
    { name: 'Saint Pierre and Miquelon', uuid: '47e97aee-071c-397c-a5d4-323d2b643303', code: 'PM', url: 'https://upload.wikimedia.org/wikipedia/commons/7/74/Flag_of_Saint-Pierre_and_Miquelon.svg' },
    { name: 'Saint Vincent and The Grenadines', uuid: '7f9f87ec-3c1e-300d-9bb8-fa93f0754e6b', code: 'VC', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Flag_of_Saint_Vincent_and_the_Grenadines.svg' },
    { name: 'Samoa', uuid: '2cc3ea35-b05a-3ec0-a5a2-88e8a482854a', code: 'WS', url: 'https://upload.wikimedia.org/wikipedia/commons/3/31/Flag_of_Samoa.svg' },
    { name: 'San Marino', uuid: 'd4dd44b6-fa46-30f5-b331-ce9e88d06242', code: 'SM', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Flag_of_San_Marino.svg' },
    { name: 'Sao Tome and Principe', uuid: 'dcb0e217-84cb-3772-b98f-a7a7a1dbe185', code: 'ST', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0a/Flag_of_São_Tomé_and_Príncipe.svg' },
    { name: 'Saudi Arabia', uuid: '9705be0d-51fb-3990-8726-ec9f56c66ba0', code: 'SA', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0d/Flag_of_Saudi_Arabia.svg' },
    { name: 'Senegal', uuid: '122bb81f-191e-3798-8be2-4b54ffd7ffa4', code: 'SN', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Flag_of_Senegal.svg' },
    {
      name: 'Serbia', uuid: '424c1b50-57f8-34af-ab97-313e2ad40058', code: 'RS', url: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Flag_of_Serbia.svg', historicalFlags: [
        { before: '2010-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Flag_of_Serbia_%282004–2010%29.svg' },
      ]
    },
    { name: 'Serbia and Montenegro', uuid: '5ebb5384-b92a-3ada-8c8a-363d5075fd44', code: 'CS', url: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Flag_of_Serbia_and_Montenegro_%281992–2006%29.svg' },
    { name: 'Seychelles', uuid: 'be43ea01-053a-3b23-b03d-2df8317a57ff', code: 'SC', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Flag_of_Seychelles.svg' },
    { name: 'Sierra Leone', uuid: '2b547f54-a97c-3481-9625-7ad9a670b1e6', code: 'SL', url: 'https://upload.wikimedia.org/wikipedia/commons/1/17/Flag_of_Sierra_Leone.svg' },
    { name: 'Singapore', uuid: 'aa344640-fd57-3960-afb4-84d0d3b69d3d', code: 'SG', url: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Flag_of_Singapore.svg' },
    { name: 'Sint Maarten (Dutch Part)', uuid: 'c7d4543d-8f19-365c-a258-f1fe90ff7ac5', code: 'SX', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Flag_of_Sint_Maarten.svg' },
    { name: 'Slovakia', uuid: 'eb52ca74-dd11-37a1-a3fa-154430bf2df2', code: 'SK', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Flag_of_Slovakia.svg' },
    { name: 'Slovenia', uuid: '5b0b6225-584c-3942-b69d-5efceb9989af', code: 'SI', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Flag_of_Slovenia.svg' },
    { name: 'Solomon Islands', uuid: '7fe4001e-eda5-3b5b-bbd8-0f773e76d09c', code: 'SB', url: 'https://upload.wikimedia.org/wikipedia/commons/7/74/Flag_of_the_Solomon_Islands.svg' },
    { name: 'Somalia', uuid: 'd58b9eb1-c88d-3529-bb4c-b66c96b18c45', code: 'SO', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Flag_of_Somalia.svg' },
    {
      name: 'South Africa', uuid: '98e3b2e5-7977-3315-bbff-4b3f885df43f', code: 'ZA', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_South_Africa.svg', historicalFlags: [
        { before: '1994-04-27', url: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Flag_of_South_Africa_%281928–1994%2C_bright_colors%29.svg' },
        { before: '1982-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Flag_of_South_Africa_%281928–1994%2C_dark_colors%29.svg' },
        { before: '1928-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Red_Ensign_of_South_Africa_%281912–1951%29.svg' },
        { before: '1912-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Red_Ensign_of_South_Africa_%281910–1912%29.svg' },
      ]
    },
    { name: 'South Georgia and the South Sandwich Islands', uuid: '38ce2215-162b-3f3c-af41-34800017e1d8', code: 'GS', url: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Flag_of_South_Georgia_and_the_South_Sandwich_Islands.svg' },
    { name: 'South Korea', uuid: 'b9f7d640-46e8-313e-b158-ded6d18593b3', code: 'KR', url: 'https://upload.wikimedia.org/wikipedia/commons/0/09/Flag_of_South_Korea.svg' },
    { name: 'South Sudan', uuid: 'd500d5dc-e4b0-30cb-92bc-1bc79ac2f5b4', code: 'SS', url: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Flag_of_South_Sudan.svg' },
    { name: 'Soviet Union', uuid: '32f90933-b4b4-3248-b98c-e573d5329f57', code: 'SU', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Flag_of_the_Soviet_Union.svg' },
    { name: 'Spain', uuid: '471c46a7-afc5-31c4-923c-d0444f5053a4', code: 'ES', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Spain.svg' },
    { name: 'Sri Lanka', uuid: '6e2d562d-a754-3036-8484-7ac576606e27', code: 'LK', url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Flag_of_Sri_Lanka.svg' },
    { name: 'Sudan', uuid: '038ad5ba-df6d-35ad-ba12-efe6edd7d0a4', code: 'SD', url: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Flag_of_Sudan.svg' },
    { name: 'Suriname', uuid: '9d1049fb-7b2d-3862-a26d-3cc58c8c7b5b', code: 'SR', url: 'https://upload.wikimedia.org/wikipedia/commons/6/60/Flag_of_Suriname.svg' },
    { name: 'Svalbard and Jan Mayen', uuid: '32f9a3f3-046f-355f-b4dc-5158d71957c8', code: 'SJ', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d9/Flag_of_Norway.svg' },
    { name: 'Sweden', uuid: '23d10872-f5ae-3f0c-bf55-332788a16ecb', code: 'SE', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_Sweden.svg' },
    { name: 'Switzerland', uuid: '1333ff06-8e3d-3c8e-9f3a-13a2a38b41df', code: 'CH', url: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Switzerland_%28Pantone%29.svg' },
    { name: 'Syria', uuid: '18086faa-7f75-3ca3-a5bb-a77a83d4b200', code: 'SY', url: 'https://upload.wikimedia.org/wikipedia/commons/5/54/Flag_of_Syria_%282025-%29.svg' },
    { name: 'Taiwan', uuid: '41637cec-9a4f-389c-86d2-fc6abf3357b5', code: 'TW', url: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Flag_of_the_Republic_of_China.svg' },
    { name: 'Tajikistan', uuid: '8259e91f-10fa-3c38-92fb-8e6822c279d5', code: 'TJ', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Flag_of_Tajikistan.svg' },
    { name: 'Tanzania', uuid: 'c2676abd-2ac7-351a-94a9-a802b3434737', code: 'TZ', url: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Flag_of_Tanzania.svg' },
    { name: 'Thailand', uuid: 'ce209e56-cda5-358e-96db-830e3405b675', code: 'TH', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Flag_of_Thailand.svg' },
    { name: 'Timor-Leste', uuid: '738aed7d-cc30-3a90-af20-21477ba1e8cc', code: 'TL', url: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Flag_of_East_Timor.svg' },
    { name: 'Togo', uuid: '9a4a20b1-eff0-364a-a157-dc709b07eadc', code: 'TG', url: 'https://upload.wikimedia.org/wikipedia/commons/6/68/Flag_of_Togo.svg' },
    { name: 'Tokelau', uuid: '756f26ff-2bc5-3d25-b429-6873ccbe160d', code: 'TK', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Flag_of_Tokelau.svg' },
    { name: 'Tonga', uuid: 'a2b8e506-3570-3a56-826e-939049c59428', code: 'TO', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Flag_of_Tonga.svg' },
    { name: 'Trinidad and Tobago', uuid: '6c290168-f3b9-3adb-9889-b856feb2c26c', code: 'TT', url: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Flag_of_Trinidad_and_Tobago.svg' },
    { name: 'Tunisia', uuid: '58955071-67c1-3491-8dec-48d28f824bda', code: 'TN', url: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Flag_of_Tunisia.svg' },
    { name: 'Türkiye', uuid: 'd3be28b4-41f7-3752-8a05-ed45e1d1e492', code: 'TR', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Flag_of_Turkey.svg' },
    { name: 'Turkmenistan', uuid: '98e38a45-b90e-3575-943e-23e26ce3a69f', code: 'TM', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/Flag_of_Turkmenistan.svg' },
    { name: 'Turks and Caicos Islands', uuid: 'a2d01b31-5184-382e-aab5-63b5944195b7', code: 'TC', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Flag_of_the_Turks_and_Caicos_Islands.svg' },
    { name: 'Tuvalu', uuid: '529117db-25de-3d09-9722-b54937a17590', code: 'TV', url: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Flag_of_Tuvalu.svg' },
    { name: 'Uganda', uuid: '1ac655f1-12d1-351a-a2b2-8404167e0e0b', code: 'UG', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Flag_of_Uganda.svg' },
    { name: 'Ukraine', uuid: '904768d0-61ca-3c40-93ac-93adc36fef4b', code: 'UA', url: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Flag_of_Ukraine.svg' },
    { name: 'United Arab Emirates', uuid: 'fe40c648-ba74-3e17-b768-58181d5ee563', code: 'AE', url: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Flag_of_the_United_Arab_Emirates.svg' },
    { name: 'United Kingdom', uuid: '8a754a16-0027-3a29-b6d7-2b40ea0481ed', code: 'GB', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_the_United_Kingdom.svg' },
    {
      name: 'United States', uuid: '489ce91b-6658-3307-9877-795b68554c98', code: 'US', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Flag_of_the_United_States.svg', historicalFlags: [
        { before: '1960-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Flag_of_the_United_States_%281959–1960%29.svg' },
        { before: '1959-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f5/Flag_of_the_United_States_%281912-1959%29.svg' },
        { before: '1912-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Flag_of_the_United_States_%281908–1912%29.svg' },
        { before: '1908-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Flag_of_the_United_States_%281896–1908%29.svg' },
        { before: '1896-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Flag_of_the_United_States_%281891–1896%29.svg' },
        { before: '1891-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Flag_of_the_United_States_%281890–1891%29.svg' },
        { before: '1890-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/8/80/Flag_of_the_United_States_%281877–1890%29.svg' },
        { before: '1877-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Flag_of_the_United_States_%281867–1877%29.svg' },
        { before: '1867-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Flag_of_the_United_States_%281865–1867%29.svg' },
        { before: '1865-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Flag_of_the_United_States_%281863–1865%29.svg' },
        { before: '1863-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Flag_of_the_United_States_%281861–1863%29.svg' },
        { before: '1861-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6c/Flag_of_the_United_States_%281859–1861%29.svg' },
        { before: '1859-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Flag_of_the_United_States_%281858–1859%29.svg' },
        { before: '1858-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Flag_of_the_United_States_%281851–1858%29.svg' },
        { before: '1851-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Flag_of_the_United_States_%281848–1851%29.svg' },
        { before: '1848-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/5/50/Flag_of_the_United_States_%281847–1848%29.svg' },
        { before: '1847-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Flag_of_the_United_States_%281846–1847%29.svg' },
        { before: '1846-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/9/9b/Flag_of_the_United_States_%281845–1846%29.svg' },
        { before: '1845-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/d/de/Flag_of_the_United_States_%281837–1845%29.svg' },
        { before: '1837-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Flag_of_the_United_States_%281836–1837%29.svg' },
        { before: '1836-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Flag_of_the_United_States_%281822–1836%29.svg' },
        { before: '1822-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/Flag_of_the_United_States_%281820–1822%29.svg' },
        { before: '1820-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Flag_of_the_United_States_%281819–1820%29.svg' },
        { before: '1819-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Flag_of_the_United_States_%281818–1819%29.svg' },
        { before: '1818-01-01', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Flag_of_the_United_States_%281795–1818%29.svg' },
      ]
    },
    { name: 'United States Minor Outlying Islands', uuid: '4e8596fe-cbee-34ce-8b35-1f3c9bc094d6', code: 'UM', url: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Flag_of_the_United_States_%28DDD-F-416E_specifications%29.svg' },
    { name: 'Uruguay', uuid: 'ea88d395-87c9-3c47-b49a-114cad41fd39', code: 'UY', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Flag_of_Uruguay.svg' },
    { name: 'U.S. Virgin Islands', uuid: 'f33958ac-4198-3ce8-a751-1c44d9b4063a', code: 'VI', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Flag_of_the_United_States_Virgin_Islands.svg' },
    { name: 'Uzbekistan', uuid: '95c0c3ee-ed52-31c4-83e6-19ced497e6d0', code: 'UZ', url: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Flag_of_Uzbekistan.svg' },
    { name: 'Vanuatu', uuid: 'c2021af8-7645-3f38-aa1b-ada0a13d4faf', code: 'VU', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6e/Flag_of_Vanuatu_%28official%29.svg' },
    { name: 'Vatican City', uuid: '289ea252-a5ae-3dbe-8857-c771a499df18', code: 'VA', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Flag_of_Vatican_City_%282023–present%29.svg' },
    { name: 'Venezuela', uuid: '2ac90d6b-04fa-3006-8a91-89da01032365', code: 'VE', url: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Flag_of_Venezuela.svg' },
    { name: 'Vietnam', uuid: '0158e991-c3c6-374a-9b9d-024bbaff6980', code: 'VN', url: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Flag_of_Vietnam.svg' },
    { name: 'Wallis and Futuna', uuid: 'd5970cc5-1a1f-3a47-83c5-8890f5a61ec3', code: 'WF', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Flag_of_Wallis_and_Futuna.svg' },
    { name: 'Western Sahara', uuid: 'c14bc23d-d5fe-3146-9ddf-2cd78ec62d8f', code: 'EH', url: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Flag_of_the_Sahrawi_Arab_Democratic_Republic.svg' },
    { name: 'Worldwide', uuid: '525d4e18-3d00-31b9-a58b-a146a916de8f', code: 'XW', url: 'https://upload.wikimedia.org/wikipedia/commons/5/50/OWF_One_World_Flag_by_Thomas_Mandl.svg' },
    { name: 'Yemen', uuid: 'e8e9ecdc-19d3-360b-8f1a-9c80e6c12830', code: 'YE', url: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Flag_of_Yemen.svg' },
    { name: 'Yugoslavia', uuid: '885dce63-c211-3033-8cf7-46cb82d440c7', code: 'YU', url: 'https://upload.wikimedia.org/wikipedia/commons/6/61/Flag_of_Yugoslavia_%281946-1992%29.svg' },
    { name: 'Zambia', uuid: 'd662dd74-1fc1-3e36-b427-bbbe29684618', code: 'ZM', url: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Flag_of_Zambia.svg' },
    { name: 'Zimbabwe', uuid: '691e8ad6-2cc8-3678-8495-1ac96bbede55', code: 'ZW', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6a/Flag_of_Zimbabwe.svg' }
  ];

  const flagDataMap = new Map();
  const uuidToCodeMap = new Map();
  /** @type {Map<string, HistoricalFlag[]>} */
  const historicalFlagsMap = new Map();

  /**
   * Extract the most relevant date from the current MusicBrainz page.
   * Looks for release dates, event dates, etc.
   * Returns a Date object or null if no date is found.
   * The result is cached per page URL.
   */
  let _cachedPageDate = undefined;
  let _cachedPageDateUrl = '';
  function getPageDate() {
    // Return cached result if same page
    if (_cachedPageDateUrl === location.href && _cachedPageDate !== undefined) {
      return _cachedPageDate;
    }
    _cachedPageDateUrl = location.href;
    _cachedPageDate = null;

    try {
      const path = location.pathname;
      const isReleasePage = /^\/release\/[0-9a-f-]{36}/i.test(path);
      const isEventPage = /^\/event\/[0-9a-f-]{36}/i.test(path);

      if (!isReleasePage && !isEventPage) {
        return _cachedPageDate;
      }

      if (isReleasePage) {
        // 1. Release page: look for the release date in the sidebar properties or release events
        const releaseDateDd = document.querySelector('#sidebar dl.properties dd.release-date, dl.properties dd.release-date');
        if (releaseDateDd) {
          const parsed = parseMBDate(releaseDateDd.textContent.trim());
          if (parsed) { _cachedPageDate = parsed; return _cachedPageDate; }
        }

        const releaseEventDate = document.querySelector('#sidebar .release-events .date, .release-events td.date, .release-information .date');
        if (releaseEventDate) {
          const parsed = parseMBDate(releaseEventDate.textContent.trim());
          if (parsed) { _cachedPageDate = parsed; return _cachedPageDate; }
        }
      }

      if (isEventPage) {
        // 2. Event page: look for event begin date
        const eventDate = document.querySelector('#sidebar dl.properties dd.begin-date, dl.properties dd.begin-date');
        if (eventDate) {
          const parsed = parseMBDate(eventDate.textContent.trim());
          if (parsed) { _cachedPageDate = parsed; return _cachedPageDate; }
        }
      }
    } catch (e) {
      // swallow
    }

    return _cachedPageDate;
  }

  /**
   * Read an element's text content inserting newlines for <br> and block boundaries,
   * without using innerText (which forces synchronous layout/reflow).
   * @param {Element} el
   * @returns {string}
   */
  function getTextWithBreaks(el) {
    let out = '';
    const walk = (node) => {
      for (let child = node.firstChild; child; child = child.nextSibling) {
        const type = child.nodeType;
        if (type === 3) {
          out += child.nodeValue || '';
        } else if (type === 1) {
          const tag = child.tagName;
          if (tag === 'BR') {
            out += '\n';
          } else {
            const isBlock = tag === 'DIV' || tag === 'P' || tag === 'LI' || tag === 'TR' || tag === 'TD' || tag === 'TH';
            if (isBlock && out && out[out.length - 1] !== '\n') out += '\n';
            walk(child);
            if (isBlock && out && out[out.length - 1] !== '\n') out += '\n';
          }
        }
      }
    };
    walk(el);
    return out;
  }

  /**
   * Try to extract a date near a specific flag element in the DOM.
   * This handles per-row dates in tables (e.g. release event lists where
   * different countries have different release dates).
   * Falls back to the global page date.
   * @param {Element} el - The flag element being processed.
   * @returns {Date|null}
   */
  function getDateForElement(el) {
    try {
      // Never apply historical dates to an area page's main heading flag
      if (el.closest('.areaheader')) {
        return null;
      }

      // Check if the flag is inside a sidebar property (e.g. Founded in / Born in / Dissolved in / Died in)
      const dd = el.closest('dd');
      if (dd) {
        const dl = dd.closest('dl.properties, dl');
        if (dl) {
          const prevDt = dd.previousElementSibling && dd.previousElementSibling.tagName === 'DT'
            ? dd.previousElementSibling.textContent.trim()
            : '';
          const isBeginArea = dd.classList.contains('begin_area') || dd.classList.contains('begin-area') ||
            /^(Founded in|Born in|Begin area)/i.test(prevDt);
          if (isBeginArea) {
            const beginDateEl = dl.querySelector('dd.begin-date, .begin-date');
            if (beginDateEl) {
              const parsed = parseMBDate(beginDateEl.textContent.trim());
              if (parsed) return parsed;
            }
          }

          const isEndArea = dd.classList.contains('end_area') || dd.classList.contains('end-area') ||
            /^(Dissolved in|Died in|End area)/i.test(prevDt);
          if (isEndArea) {
            const endDateEl = dl.querySelector('dd.end-date, .end-date');
            if (endDateEl) {
              const parsed = parseMBDate(endDateEl.textContent.trim());
              if (parsed) return parsed;
            }
          }
        }
      }

      // Check if the flag is inside a release-event block or list item with its own date
      const releaseEvent = el.closest('.release-event, .release-events li, li');
      if (releaseEvent) {
        const dateEl = releaseEvent.querySelector('.date, .release-date');
        if (dateEl) {
          const parsed = parseMBDate(dateEl.textContent.trim());
          if (parsed) return parsed;
        }
        const releaseText = getTextWithBreaks(releaseEvent);
        const textDateMatch = releaseText.match(/\b(\d{4}(?:-\d{1,2}(?:-\d{1,2})?)?)\b/);
        if (textDateMatch) {
          const parsed = parseMBDate(textDateMatch[1]);
          if (parsed) return parsed;
        }
      }

      // Check if the flag is inside a table cell that itself contains a date (e.g. Country/Date column)
      const cell = el.closest('td');
      if (cell) {
        const dateInCell = cell.querySelector('.date, .release-date, .begin-date');
        if (dateInCell) {
          const parsed = parseMBDate(dateInCell.textContent.trim());
          if (parsed) return parsed;
        }
        const cellText = getTextWithBreaks(cell);
        const cellDateMatch = cellText.match(/\b(\d{4}(?:-\d{1,2}(?:-\d{1,2})?)?)\b/);
        if (cellDateMatch) {
          const parsed = parseMBDate(cellDateMatch[1]);
          if (parsed) return parsed;
        }
      }

      // Check if the flag is inside a table row with its own date cell
      const row = el.closest('tr');
      if (row) {
        // Check column header when inside a standard data table (e.g. Artists/Series/Labels table)
        if (cell) {
          const table = row.closest('table');
          const headerRow = table && table.querySelector('thead tr');
          if (headerRow) {
            const headers = Array.from(headerRow.children);
            const rowCells = Array.from(row.children);
            const colIndex = rowCells.indexOf(cell);
            const colHeader = colIndex >= 0 && headers[colIndex]
              ? headers[colIndex].textContent.trim()
              : '';

            // "Area" column represents the entity's general/current area, not Begin/End dates
            if (/^Area$/i.test(colHeader)) {
              return null;
            }

            // Pair "Begin area" with "Begin" and "End area" with "End"
            if (/^Begin area$/i.test(colHeader) || /^End area$/i.test(colHeader)) {
              const targetDateHeader = /^Begin area$/i.test(colHeader)
                ? /^(Begin|Begin date|Born|Founded)$/i
                : /^(End|End date|Died|Dissolved)$/i;
              const dateIdx = headers.findIndex(h => targetDateHeader.test(h.textContent.trim()));
              if (dateIdx >= 0 && rowCells[dateIdx]) {
                const parsed = parseMBDate(rowCells[dateIdx].textContent.trim());
                if (parsed) return parsed;
              }
              return null;
            }
          }
        }

        const dateCell = row.querySelector('td.date, td.release-date, .date, .begin-date');
        if (dateCell) {
          const parsed = parseMBDate(dateCell.textContent.trim());
          if (parsed) return parsed;
        }
        // Fallback for tables without a .date class on the date column (e.g. Events table or split Date columns)
        const cells = row.querySelectorAll('td');
        for (const td of cells) {
          if (td.querySelector('a, input')) continue;
          const parsed = parseMBDate(getTextWithBreaks(td).trim());
          if (parsed) return parsed;
        }

        // Check if this is an edit details table (e.g. /edit/<id>) where Country/Area and Date are in sibling rows
        const detailsTable = row.closest('table.details, .edit-details table');
        if (detailsTable) {
          const th = row.querySelector('th');
          const label = th ? th.textContent.trim() : '';
          let dateLabelPattern = /^(Date|Release date):?$/i;
          if (/^(Begin area|Born in|Founded in):?$/i.test(label)) {
            dateLabelPattern = /^(Begin date|Born|Founded):?$/i;
          } else if (/^(End area|Died in|Dissolved in):?$/i.test(label)) {
            dateLabelPattern = /^(End date|Died|Dissolved):?$/i;
          } else if (/^(Country|Location|Place):?$/i.test(label)) {
            dateLabelPattern = /^(Date|Release date|Begin date):?$/i;
          }

          const isOld = !!(cell && cell.classList.contains('old'));
          const isNew = !!(cell && cell.classList.contains('new'));

          for (const siblingRow of detailsTable.querySelectorAll('tr')) {
            const sibTh = siblingRow.querySelector('th');
            if (!sibTh || !dateLabelPattern.test(sibTh.textContent.trim())) continue;
            const targetTd = (isOld && siblingRow.querySelector('td.old')) ||
              (isNew && siblingRow.querySelector('td.new')) ||
              siblingRow.querySelector('td');
            if (targetTd) {
              const parsed = parseMBDate(targetTd.textContent.trim());
              if (parsed) return parsed;
            }
          }
        }
      }
    } catch (e) {
      // swallow
    }

    // Fall back to the global page date
    return getPageDate();
  }

  /**
   * Parse a MusicBrainz-style date string.
   * Supports: "YYYY-MM-DD", "YYYY-MM", "YYYY", "DD MMMM YYYY", etc.
   * @param {string} str
   * @returns {Date|null}
   */
  function parseMBDate(str) {
    if (!str) return null;
    // ISO-ish: 2024-01-15, 2024-01, 2024 (may be followed by e.g. " (63 years ago)", " Mon", or " – 2024-01-16")
    const isoMatch = str.match(/^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?(?=\s|–|—|$)/);
    if (isoMatch) {
      const y = parseInt(isoMatch[1], 10);
      const m = isoMatch[2] ? parseInt(isoMatch[2], 10) - 1 : 0;
      const d = isoMatch[3] ? parseInt(isoMatch[3], 10) : 1;
      if (y >= 1000 && y <= 9999) return new Date(y, m, d);
    }
    // Try native Date parsing as a last resort
    const native = new Date(str);
    if (!isNaN(native.getTime()) && native.getFullYear() >= 1000) return native;
    return null;
  }

  /**
   * Resolve the correct flag URL for a country code, taking into account
   * the contextual date. If the date is before a historical flag's threshold,
   * return the historical flag URL instead of the current one.
   * @param {string} code - Country code (e.g. 'CA')
   * @param {Date|null} date - The contextual date
   * @returns {string} - The flag URL to use
   */
  function resolveFlagUrl(code, date) {
    const currentUrl = flagDataMap.get(code);
    if (!currentUrl) return '';

    if (!date) return currentUrl;

    const historical = historicalFlagsMap.get(code);
    if (!historical || historical.length === 0) return currentUrl;

    // historicalFlags are sorted newest-first (e.g. 1965, 1957, 1921).
    // We want the most specific (oldest) match: keep iterating and
    // remember the last entry whose threshold is still after our date.
    const time = date.getTime();
    let matched = null;
    for (const hf of historical) {
      if (time < hf.threshold) {
        matched = hf.url;
      }
    }
    if (matched) return matched;

    return currentUrl;
  }

  // Narrow skip: only tab-related containers that caused the extra icon previously
  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.dataset && (el.dataset.hqSkip === 'true' || el.dataset.hqProcessed === 'true')) return true;
    try {
      if (el.closest('.tabs, ul.tabs, .subtabs, .page_tabs, [role="tablist"], .tabs-wrap')) {
        try { el.dataset.hqSkip = 'true'; } catch (e) { }
        return true;
      }
    } catch (e) {
      // swallow
    }
    return false;
  }

  const nodeCache = new Map();

  // Create and style inline <img> for flags
  function createFlagImgElement(code, url) {
    if (nodeCache.has(code)) {
      const cachedImg = nodeCache.get(code).cloneNode(true);
      if (cachedImg.src !== url) cachedImg.src = url;
      return cachedImg;
    }
    const img = document.createElement('img');
    img.className = 'mb-hq-flag-img';
    img.setAttribute('data-hq-flag', code);
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.style.setProperty('width', '16px', 'important');
    img.style.setProperty('height', '11px', 'important');
    img.style.setProperty('display', 'inline-block', 'important');
    img.style.setProperty('vertical-align', 'baseline', 'important');
    img.style.setProperty('margin-left', '0.05em', 'important');
    img.style.setProperty('margin-right', '0.40em', 'important');
    img.style.setProperty('object-fit', 'cover', 'important');
    img.style.setProperty('box-shadow', '0 0 0 1px #ccc', 'important');
    img.style.setProperty('border', 'none', 'important');
    img.src = url;

    nodeCache.set(code, img.cloneNode(true));
    return img;
  }

  function styleExistingImg(img, code, url) {
    img.classList.add('mb-hq-flag-img');
    img.setAttribute('data-hq-flag', code);
    try { img.alt = ''; } catch (e) { }
    try { img.setAttribute('aria-hidden', 'true'); } catch (e) { }
    img.style.setProperty('width', '16px', 'important');
    img.style.setProperty('height', '11px', 'important');
    img.style.setProperty('display', 'inline-block', 'important');
    img.style.setProperty('vertical-align', 'baseline', 'important');
    img.style.setProperty('margin-right', '0.40em', 'important');
    img.style.setProperty('object-fit', 'cover', 'important');
    img.style.setProperty('box-shadow', '0 0 0 1px #ccc', 'important');
    img.style.setProperty('border', 'none', 'important');
    img.src = url;
  }

  // Remove leftover space reserved by background flags (only when it looks like flag-space)
  function removeLegacySpacingIfNeeded(el) {
    try {
      el.style.setProperty('padding-left', '0px', 'important');
      try { el.style.setProperty('padding-inline-start', '0px', 'important'); } catch (e) { }
      el.style.setProperty('background-image', 'none', 'important');
      el.style.setProperty('background-position', '0 50%', 'important');
      el.style.setProperty('background-size', 'auto', 'important');
      el.style.setProperty('background-repeat', 'no-repeat', 'important');
    } catch (e) { /* silent */ }
  }

  // Clear stale processed markers left by partial/old runs
  function clearStaleProcessedMarkers() {
    try {
      document.querySelectorAll('.flag[data-hq-processed]').forEach(el => {
        // if wrapper doesn't contain a recognized processed image, clear markers so we can reprocess
        const hasOurImg = !!el.querySelector('img.mb-hq-flag-img');
        const hasAnyFlagImg = !!Array.from(el.querySelectorAll('img')).find(i => (i.src || '').includes('/flags/'));
        if (!hasOurImg && !hasAnyFlagImg) {
          el.removeAttribute('data-hq-processed');
          el.removeAttribute('data-hq-code');
          el.removeAttribute('data-hq-skip');
        }
      });

      // Also clear any standalone img markers that were incorrectly set without our class
      document.querySelectorAll('img[data-hq-processed]:not(.mb-hq-flag-img)').forEach(img => {
        // if image doesn't have our class, remove the marker so it can be processed
        img.removeAttribute('data-hq-processed');
        img.removeAttribute('data-hq-code');
        img.removeAttribute('data-hq-skip');
      });
    } catch (e) {
      // swallow
    }
  }

  // Ensure map populated
  function ensureFlagMap() {
    if (flagDataMap.size === 0) {
      COUNTRIES.forEach(c => {
        flagDataMap.set(c.code, c.url);
        uuidToCodeMap.set(c.uuid.toLowerCase(), c.code);
        if (c.historicalFlags && c.historicalFlags.length > 0) {
          const parsed = c.historicalFlags
            .map(hf => {
              const threshold = parseMBDate(hf.before);
              return threshold ? { before: hf.before, threshold: threshold.getTime(), url: hf.url } : null;
            })
            .filter(Boolean);
          if (parsed.length > 0) {
            historicalFlagsMap.set(c.code, parsed);
          }
        }
      });
    }
  }

  // --- Core DOM processing ---
  function processFlags() {
    try {
      ensureFlagMap();
      // Process .flag wrappers
      document.querySelectorAll('.flag:not([data-hq-processed]):not([data-hq-skip])').forEach(el => {
        if (shouldSkipElement(el)) return;
        let code = null;
        el.classList.forEach(cls => {
          const m = cls.match(/^flag-([a-z]{2}(?:-[a-z0-9]+)?)$/i);
          if (m) code = m[1].toUpperCase();
        });
        if (!code || !flagDataMap.has(code)) return;

        // Attempt to apply; only mark processed after success
        applyHQToElement(el, code, /*markOnSuccess=*/true);
      });

      // Process standalone <img src="/flags/...">
      document.querySelectorAll('img[src*="/flags/"]:not([data-hq-processed]):not([data-hq-skip])').forEach(img => {
        if (shouldSkipElement(img)) return;
        const match = (img.src || '').match(/\/flags\/([a-z]{2}(?:-[a-z0-9]+)?)\./i);
        if (!match) return;
        const code = match[1].toUpperCase();
        if (!flagDataMap.has(code)) return;

        applyHQToElement(img, code, /*markOnSuccess=*/true);
      });

      // Process unflagged area links (e.g. search results)
      const directAreaLinkRegex = /\/area\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?(?:\?.*|#.*)?$/i;
      document.querySelectorAll('a[href*="/area/"]:not([data-hq-processed]):not([data-hq-skip])').forEach(link => {
        if (shouldSkipElement(link)) return;
        if (link.closest('.tabs') || link.closest('.external_links')) {
          try { link.dataset.hqSkip = 'true'; } catch (e) { }
          return;
        }

        // If the link is a native MB prepended annotation icon, or already in a .flag wrapper, skip it
        if (!link.textContent.trim() || link.closest('.area-icon') || link.closest('.type-icon') || link.querySelector('img') || link.closest('.flag')) {
          return;
        }

        const uuidMatch = link.href.match(directAreaLinkRegex);
        if (!uuidMatch) return;

        const code = uuidToCodeMap.get(uuidMatch[1].toLowerCase());

        // Ensure wrap for all area links regardless of flag
        if (!link.closest('.mfe-flag-wrapper')) {
          let wrapStartNode = link;
          if (link.parentElement && link.parentElement.classList.contains('flag')) {
            wrapStartNode = link.parentElement;
          }

          let targetNode = wrapStartNode;
          let nxt = targetNode.nextSibling;
          if (nxt && nxt.nodeType === Node.TEXT_NODE && /^[\s\u00A0]*$/.test(nxt.nodeValue || '')) {
            targetNode = nxt;
            nxt = nxt.nextSibling;
          }
          if (nxt && nxt.nodeType === Node.ELEMENT_NODE && (nxt.classList.contains('comment') || nxt.classList.contains('disambiguation'))) {
            targetNode = nxt;
            nxt = nxt.nextSibling;
          }
          if (nxt && nxt.nodeType === Node.TEXT_NODE && /^[\s\u00A0]*,/.test(nxt.nodeValue || '')) {
            const commaIndex = nxt.nodeValue.indexOf(',');
            if (commaIndex !== -1 && commaIndex + 1 < nxt.nodeValue.length) {
              nxt.splitText(commaIndex + 1);
            }
            targetNode = nxt;
          }

          const wrapper = document.createElement('span');
          wrapper.className = 'mfe-flag-wrapper';
          wrapStartNode.parentNode.insertBefore(wrapper, wrapStartNode);

          let curr = wrapStartNode;
          while (curr) {
            let next = curr.nextSibling;
            wrapper.appendChild(curr);
            if (curr === targetNode) break;
            curr = next;
          }
        }

        if (!code) return;

        link.classList.remove('arealink');
        applyHQToElement(link, code, true);
      });
    } catch (e) {
      // swallow to avoid breaking page scripts
      try { console.error('MBHQ: processFlags failed', e); } catch (e2) { }
    }
  }

  const pendingPromises = new Map();

  // applyHQToElement(el, code, markOnSuccess)
  function applyHQToElement(el, code, markOnSuccess) {
    const baseUrl = flagDataMap.get(code);
    if (!baseUrl) return;
    if (shouldSkipElement(el)) return;

    // Resolve historical flag based on contextual date (only look up dates for codes with historical flags)
    const contextDate = historicalFlagsMap.has(code) ? getDateForElement(el) : null;
    const url = resolveFlagUrl(code, contextDate);

    if (url.startsWith('data:')) {
      _doApplyHQ(el, code, url, markOnSuccess);
    } else {
      // Use a distinct cache key for historical flags (code + url hash)
      const isHistorical = (url !== baseUrl);
      const cacheKey = isHistorical ? code + ':' + url.slice(-40) : code;
      try { el.dataset.hqCacheKey = cacheKey; } catch (e) { }

      if (!pendingPromises.has(cacheKey)) {
        const p = getCachedFlagDB(cacheKey, url).then(cached => {
          if (cached) {
            return cached;
          }
          // Fetch the flag (historical or current)
          const fetchTarget = { code: cacheKey, url: url };
          fetchAndCache(fetchTarget, (newData) => {
            if (!isHistorical) {
              flagDataMap.set(code, newData);
            }
            updateAllProcessedFlagsForCode(code, cacheKey, newData);
          });
          return url;
        });
        pendingPromises.set(cacheKey, p);
      }

      pendingPromises.get(cacheKey).then(finalUrl => {
        if (el.dataset.hqProcessed === 'true') return;
        _doApplyHQ(el, code, finalUrl, markOnSuccess);
      });
    }
  }

  function _doApplyHQ(el, code, url, markOnSuccess) {
    if (shouldSkipElement(el)) return;

    // Helper to mark processed (on the wrapper or image)
    function markProcessed(node) {
      try {
        if (node && node.nodeType === 1) {
          node.dataset.hqProcessed = 'true';
          node.dataset.hqCode = code;
        }
      } catch (e) { }
    }

    // If element itself is an <img>, update in-place
    if (el.tagName === 'IMG') {
      try {
        styleExistingImg(el, code, url);
        markProcessed(el);
        if (el.parentElement) removeLegacySpacingIfNeeded(el.parentElement);
        return;
      } catch (e) {
        return;
      }
    }

    // Try to find an inner image we can reuse
    let existingFlagImg = null;
    try {
      existingFlagImg = Array.from(el.querySelectorAll('img')).find(img => {
        if (img.classList.contains('mb-hq-flag-img')) return true;
        try { if ((img.src || '').includes('/flags/')) return true; } catch (e) { }
        if (img.classList.contains('flag')) return true;
        return false;
      });
    } catch (e) { existingFlagImg = null; }

    if (existingFlagImg) {
      if (shouldSkipElement(existingFlagImg)) return;
      try {
        styleExistingImg(existingFlagImg, code, url);
        markProcessed(existingFlagImg);
        // mark wrapper too for quick lookup
        markProcessed(el);
        removeLegacySpacingIfNeeded(el);
      } catch (e) { }
      return;
    }

    // Only check background-image for <a> elements (where placement differs inside vs before)
    if (el.tagName === 'A') {
      let computedBg = null;
      try { computedBg = window.getComputedStyle(el).backgroundImage; } catch (e) { computedBg = null; }
      const hasBg = computedBg && computedBg !== 'none' && computedBg !== 'initial';

      removeLegacySpacingIfNeeded(el);
      const img = createFlagImgElement(code, url);
      if (hasBg) {
        try {
          if (el.firstChild) el.insertBefore(img, el.firstChild);
          else el.appendChild(img);
          markProcessed(img);
          markProcessed(el);
        } catch (e) {
          try { el.parentNode && el.parentNode.insertBefore(img, el); markProcessed(img); markProcessed(el); } catch (e2) { }
        }
      } else {
        try {
          if (el.parentNode) el.parentNode.insertBefore(img, el);
          markProcessed(img);
          markProcessed(el);
        } catch (e) { }
      }
      return;
    }

    // Default: insert inline <img> at start and mark after success
    removeLegacySpacingIfNeeded(el);
    const img = createFlagImgElement(code, url);
    try {
      if (el.firstChild) el.insertBefore(img, el.firstChild);
      else el.appendChild(img);
      markProcessed(img);
      markProcessed(el);
    } catch (e) {
      try { el.parentNode && el.parentNode.insertBefore(img, el); markProcessed(img); markProcessed(el); } catch (e2) { /* fail silently */ }
    }
  }

  function updateAllProcessedFlagsForCode(code, cacheKey, newUrl) {
    const url = newUrl || flagDataMap.get(code);
    if (!url) return;
    document.querySelectorAll(`[data-hq-processed="true"][data-hq-code="${code}"]`).forEach(el => {
      if (shouldSkipElement(el)) return;
      if (cacheKey && el.dataset && el.dataset.hqCacheKey && el.dataset.hqCacheKey !== cacheKey) return;
      if (el.tagName === 'IMG') {
        try { el.src = url; } catch (e) { }
        return;
      }
      let img = null;
      try { img = el.querySelector('img.mb-hq-flag-img[data-hq-flag="' + code + '"]') || el.querySelector('img.mb-hq-flag-img') || el.querySelector('img'); } catch (e) { img = null; }
      if (img) {
        if (shouldSkipElement(img)) return;
        try { styleExistingImg(img, code, url); } catch (e) { }
      }
    });
  }

  // --- Caching logic (IndexedDB) ---
  let dbPromise = null;
  function getDB() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open('MusicBrainzCountryFlags', 1);
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains('flags')) db.createObjectStore('flags');
        };
        request.onsuccess = (event) => resolve(event.target.result);
        request.onerror = (event) => reject(event.target.error);
      });
    }
    return dbPromise;
  }

  function getCachedFlagDB(code, currentUrl) {
    return getDB().then(db => {
      return new Promise((resolve) => {
        try {
          const transaction = db.transaction('flags', 'readonly');
          const store = transaction.objectStore('flags');
          const request = store.get(code);
          request.onsuccess = () => {
            const result = request.result;
            if (!result) return resolve(null);
            if (typeof result === 'string') {
              // Legacy format, invalidate
              resolve(null);
            } else if (result.source !== currentUrl) {
              // URL changed, invalidate
              resolve(null);
            } else {
              resolve(result.url);
            }
          };
          request.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    }).catch(() => null);
  }

  function setCachedFlagDB(code, dataUrl, sourceUrl) {
    return getDB().then(db => {
      return new Promise((resolve, reject) => {
        try {
          const transaction = db.transaction('flags', 'readwrite');
          const store = transaction.objectStore('flags');
          const request = store.put({ url: dataUrl, source: sourceUrl }, code);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
        } catch (e) { resolve(); }
      });
    }).catch(() => { });
  }

  function clearOldLocalStorageCache() {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith('mb_hq_flag_cache_')) localStorage.removeItem(key);
      }
    } catch (e) { }
  }

  function fetchAndCache(country, callback) {
    const fetchingKey = 'mb_hq_flag_fetching_' + country.code;
    try {
      if (sessionStorage.getItem(fetchingKey)) return;
      sessionStorage.setItem(fetchingKey, '1');
    } catch (e) { }

    GM_xmlhttpRequest({
      method: 'GET',
      url: country.url,
      responseType: 'blob',
      onload: function (response) {
        if (response.status >= 200 && response.status < 300) {
          const reader = new FileReader();
          reader.onloadend = () => {
            try {
              if (typeof reader.result === 'string') {
                setCachedFlagDB(country.code, reader.result, country.url);
                if (callback) callback(reader.result);
              }
            } catch (e) { } finally {
              try { sessionStorage.removeItem(fetchingKey); } catch (e) { }
            }
          };
          reader.readAsDataURL(response.response);
        } else {
          try { sessionStorage.removeItem(fetchingKey); } catch (e) { }
        }
      },
      onerror: function () { try { sessionStorage.removeItem(fetchingKey); } catch (e) { } }
    });
  }

  // --- Init + observer (throttle) ---
  function init() {
    clearOldLocalStorageCache();
    clearStaleProcessedMarkers();
    ensureFlagMap();

    // inject css
    const style = document.createElement('style');
    style.textContent = `
      span.flag { white-space: nowrap !important; }
      .mfe-flag-wrapper { display: inline !important; white-space: nowrap !important; }
      .mfe-flag-wrapper * { white-space: nowrap !important; }
      .mfe-flag-wrapper a.arealink { display: inline-block !important; }
    `;
    document.head.appendChild(style);

    // initial processing
    processFlags();

    // Observe DOM with small throttle
    const observer = new MutationObserver(() => {
      // Invalidate page date cache on DOM changes (SPA navigation)
      _cachedPageDate = undefined;

      if (observer._scheduled) return;
      observer._scheduled = setTimeout(() => {
        try { processFlags(); } catch (e) { }
        try { observer.takeRecords(); } catch (e) { }
        clearTimeout(observer._scheduled);
        observer._scheduled = null;
      }, 120);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // expose manual trigger
    try { window.MBHQ_processFlags = processFlags; } catch (e) { }
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
