[comment]: # (Copyright © PGPi Initiative. All rights reserved.)
[comment]: # ()
[comment]: # (SPDX-License-Identifier: CC-BY-SA-3.0)


# Batch-create login cluster and satellites

This guide assumes the control node and managed nodes are on the same Tailscale
network ("tailnet").

The installation of Tailscale on all these nodes is not yet covered by this
recipe.


# Goal

1. Creating a login cluster with an admin account backed by Google Login.
  * The login cluster will run the _stable_ version of Arvados packages from
    the current 3.2.x release.  
  * Any user with a Google account will be able to authenticate to the
    login cluster, but they will need manual activation by the admin user of
    Arvados.
2. Creating satellite clusters that federate with the login cluster.
  * The satellite clusters will run the `3.3.0~dev` version of an Arvados-CE
    fork.


# Parameters

You must decide the values of the following parameters, to be used in the following steps.

* [Cluster IDs](https://doc.arvados.org/main/install/install-manual-prerequisites.html#clusterid) and domain names (tailnet domain)  
  * In this example we will name the login cluster `xlogn` and the satellite
    clusters `xtmp1`, `xtmp2`. The base domain is the tailsale domain
    `your-domain.ts.net`.  
  * For clarity, we have this following convention: _The subdomain of an
    Arvados cluster is its cluster ID_. So the Arvados cluster `xlogn` is at
    the domain `xlogn.your-domain.ts.net`, etc. This must be separately
    configured when creating these hosts, by setting each host's hostname.
    (Tip: it's at `/etc/hostname`; the content of the file is the hostname
    without the domain name).
* 4 random passwords for each host.


# Prerequisites

These must be done before using the Ansible playbook in this recipe.

* 3 virtual machine guests or physical hosts, for `xlogn` (login cluster),
  `xtmp1`, and `xtmp2` each. They should run Ubuntu LTS 24.04.
* Each of the managed nodes (hosts where we install Arvados) are on the same
  tailnet (`your-domain.ts.net`), and their tailnet domains follow the naming
  convention described just above.  
* An Ansible control node is also on the same tailnet.  
* The [assumptions for single-node Ansible-based
  installation](https://doc.arvados.org/main/install/install-single-host.html)
  are met by all the hosts.  
  * (Namely, Ansible control node, sudo-capable user account on Ansible managed
    nodes, SSH server running on managed nodes, tailscale up and running on all
    nodes.)
  * The Linux username of the sudo-capable user account on the managed nodes,
    in this guide, is `pgpadmin`, but this can be changed in the inventory file
    (see below). The password of this user shall be the same on the 3 hosts.


# Google login setup

This step is entirely outside the installation of Arvados. It is for
configuring Google OAuth, the cloud service provider for our setup.

The basic steps are described here on the Arvados doc site: [Set up web based
login \> Google](https://doc.arvados.org/main/install/setup-login.html#google).

However, note that Google changes its UI from time to time, and the setup may
have been out of date.

To begin, log into [Google Developer Console](https://console.developers.google.com/).

## Creating a new Google Cloud project

* Between the "Google Cloud" wordmark near the upper left, and the Search box,
  there is a rectangle area. Click on that. In the "Select a resource" box that
  appears, click on "New Project" in the upper-right area of the box.
* In the next step ("New Project"), type in the project name and fill in the
  other information.
* You will be redirected to the "Welcome" page while the project is being
  created. After that, you can go to the new project either from the
  notification area ("Select Project" in the new message), or the same box that
  led to "Select a resource".

## Set up new project for OAuth

* For the new project, go to "API & Services", either from the "Quick access"
  on the "Welcome" page, or click on the three-horizontal-lines button
  somewhere near the upper left and select "API & Services" in the menu.
* In the "API & Services" page that follows, click on "+ Enable APIs and
  services" in the main panel.
* In the page that follows ("Welcome to the API Library"), search for "Google
  People API", hit enter, select it from the search results, and click on
  "Enable".
* After enabling that, click on "OAuth consent screen" in the panel on the
  left. Then, click on "Get started" in the main panel.
* In the wizard-type setup that follows, the first step is "App information".
  Fill in the "app name" and choose the support email. Click on Next.
* The second step is "Audience": choose "External", click on Next.
* The third step is "Contact information"; fill in the blank and click on Next.
* Finally, agree to the Google API User Data Policy and "Continue" (finish),
  and hit "Create".

## Configure OAuth

We are now at the "OAuth Overview" panel. There is a series of items in the
menu panel on the left side.

* Go to the "Branding" menu item (this corresponds to the Step 3 of the
  [Arvados web-based login
  guide](https://doc.arvados.org/main/install/setup-login.html#google) also
  linked above). Under **Authorized domains**, click on "+ Add domain" and type
  `your-domain.ts.net` (the Tailscale domain of the cluster). Click on "Save".
* Go to the "Clients" menu item, so that we can carry out the other steps in
  the Arvados doc. In the ensuing main panel, click on "+ Create client".
* In the " Create OAuth client ID" panel that follows, for the "Application
  type", select "web application" (this is the Step 5 in the Arvados doc). Add
  a "Name" for this client.
* For Arvados doc Step 6, when adding **JavaScript origin**, click on "+ Add
  URI" and type **`https://xlogn.your-domain.ts.net`** (This is the [Web
  origin](https://developer.mozilla.org/en-US/docs/Glossary/Origin) of the
  Workbench site).
* In Step 7, when adding **Redirect URI**, click on "+ Add URI" and type
  `https://xlogn.your-domain.ts.net:8443/login`.
  * About the redirect URI, the Arvados doc
    [says](https://doc.arvados.org/main/install/setup-login.html#google:~:text=Add%20the%20Redirect%20URI%3A%20https%3A%2F%2FClusterID%2Eexample%2Ecom%2Flogin%2E%20The%20host%20part%20of%20this%20URI%20should%20match%20the%20ExternalURL%20of%20the%20Arvados%20controller%20service%20as%20specified%20in%20the%20configuration%20file%20%2Fetc%2Farvados%2Fconfig%2Eyml%2C%20including%20the%20port%20if%20specified%2E),
    "\[t\]he host part of this URI should match the **`ExternalURL` of the
    Arvados controller service** as specified in the configuration file
    `/etc/arvados/config.yml`, including the port if specified." And that's
    what we did here. The path part of the URI is `/login`. Port 8443 is the
    default port for the controller service and we advise that it not be
    changed.  
* (\!\!\! Important) For **Step 8**, click on Create, and save the generated
  **Client ID and Client secret** to a secure place for later use. **This file
  will be called "`client-secret.json`" in the rest of the guide**.
  * You only get to **see the generated secrets once**, so it's necessary to
    save those values.
  * Click on "Download JSON" to save the info to a file.

# Prepare for Ansible usage on control node

## Install Ansible and clone source repositories

* Follow the [official Arvados single-node installation guide to download
  Arvados source repo and install
  Ansible](https://doc.arvados.org/main/install/install-single-host.html)  
  * In this guide, we assume that the source code of Arvados is cloned into the
    `$HOME/arvados-ce` directory.
  * Follow the "Download the installer" and "Install Ansible \-\> Option 1\.
    Install Ansible with pipx" steps:

```bash
cd
git clone --depth=1 --branch=main https://github.com/scorpia-labs/arvados-ce.git
sudo apt install pipx
cd arvados/tools/ansible
./install-ansible.sh
```

* Make a copy of the playbooks:

```bash
cp -r arvados-ce/contrib/hgram-setup federation-setup
```

This will create the directory `$HOME/federation-setup`.

## Fill in federation cluster details in federation inventory

In the `$HOME/federation-setup` directory we just made, make a further copy of
the example inventory file:

```bash
cd "$HOME/federation-setup"
cp example-inventory.yml federation-inventory.yml
```

Then, edit the file `federation-inventory.yml` with a text editor. The most
relevant sections of the file will look like the following:

```yaml
# Hosts in the federation are grouped by their roles -- login cluster vs.
# satellite clusters. In this example, satellite clusters run the latest
# developmental version of Arvados.
hgram_federation:
  vars:
    [...]
    hgram_admin_login: "example@your-domain.example"
    hgram_login_delegation_host: "{{ groups['hgram_login_cluster'][0] | default('') }}"

  [...]
  children:
    hgram_login_cluster:
    hgram_satellite_clusters:
      vars:
        arvados_apt_suites: "-dev"
        # You may add an alternative APT and Docker container source for the
        # Arvados packages.
        arvados_apt_url: "https://scorpia-labs.github.io/arvados-ce"
        hgram_default_runner_image_name: "ghcr.io/scorpia-labs/ergon"

# Customizable host-specific information, including passwords, secrets, and
# settings specific to the host roles (login cluster vs. satellite).
# To generate passwords or secrets, you can use the following command:
#     tr -dc A-Za-z0-9 </dev/urandom | head -c 64
hgram_login_cluster:
  hosts:
    xlogn.your-domain.example:
      arvados_cluster_id: xlogn
      hgram_postgresql_password: "FIXMEFIXME"
      hgram_management_token: "FIXMEFIXME"
      hgram_system_root_token: "FIXMEFIXME"
      hgram_blob_signing_key: "FIXMEFIXME"
      hgram_google_login_client_secrets_path: /PATH/TO/GOOGLE/LOGIN/CREDS.json
      hgram_login_cluster_trusted_clients:
        - "https://*.your-domain.example"

hgram_satellite_clusters:
  hosts:
    xtmp1.your-domain.example:
      arvados_cluster_id: xtmp1
      hgram_postgresql_password: "FIXMEFIXME"
      hgram_management_token: "FIXMEFIXME"
      hgram_system_root_token: "FIXMEFIXME"
      hgram_blob_signing_key: "FIXMEFIXME"

    xtmp2.your-domain.example:
      arvados_cluster_id: xtmp2
      hgram_postgresql_password: "FIXMEFIXME"
      hgram_management_token: "FIXMEFIXME"
      hgram_system_root_token: "FIXMEFIXME"
      hgram_blob_signing_key: "FIXMEFIXME"
```

### Explanation of inventory customizations

#### For all clusters

For all clusters, the per-cluster unique passwords (those `"FIXMEFIXME"`s)
should be filled in, individually.

#### For login cluster

The parts under the key `hgram_login_cluster` are meant for the _login
cluster_.

Change the email address in the part

```yaml
    hgram_admin_login: "example@your-domain.example"
```

to the actual email you want to use for the federation admin user. This must be
an email ID of a Google user.

Change the domain names to the real domain of the login cluster (in this guide
we're using "`xlogn.your-domain.ts.net`").

The value of the key `hgram_google_login_client_secrets_path` should be
replaced with the real, absolute path to the **`client-secrets.json`** file we
downloaded when setting up the Google login in Google Cloud console.

The part in the inventory file

```yaml
      hgram_login_cluster_trusted_clients:
        - "https://*.your-domain.example"
```

means that the login cluster trusts all satellite clusters on the parent
domain. Remember to fill in the actual domain (so it becomes, say,
`"https://*.your-domain.ts.net"`).

#### For satellite clusters

The parts under the key `hgram_satellite_clusters` are for info about the
_satellite clusters_.

The IDs and hostnames of the satellite clusters have been changed to
`xtmp`/`xtmp2` following the convention of this guide.

The `arvados_apt_url` var points to the APT repo URL of a CE-fork binaries. To
deploy from your own fork, please fill in the URL of your own APT deployment.

The `hgram_default_runner_image_name` var sets the name (without tag) of the
default CWL runner image name on the cluster that is advertised to the clients
via the public config file. To test your own fork, set it to your own image
name (TO BE DOCUMENTED).

## Run Ansible playbooks

Still inside the `$HOME/federation-setup` directory, run the command

```bash
ansible-playbook -K \
    -e "arvados_srcdir=$HOME/arvados-ce" \
    -i federation-inventory.yml \
    install-pgpi-cluster.yml
```

Note that here `$HOME/arvados-ce` is the directory of the Arvados source files we cloned.


# Log in to the clusters

Starting from any host on the same tailnet, point the browser to the satellite
cluster's Workbench address, e.g. `https://xtmp1.your-domain.ts.net/`

Click on "Log in" and you will be redirected to the Google account login page,
where you can log in with a Google account.

If the email address you use to login to Google matches the admin email address
set up in the inventory file, you will log in as the already-created Arvados
admin user.  
